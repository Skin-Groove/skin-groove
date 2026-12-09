// Reads the shop catalog from the Shopify Storefront API. The shop pages render
// on the Worker, so each page view makes one request.

import { z } from 'zod'

import { shelves } from './shelf'

interface Catalog {
	endpoint: string
	headers: Record<string, string>
	/** Replaces the collections of a store that has none for the shelves. */
	fakeCollections?: (products: ProductCard[]) => Map<string, string[]>
}

// Shopify designs the public token for browsers, so the Worker needs no secret.
// The Storefront API sets no request limit, and the future cart island uses the
// same token from the browser.
const skinGroove: Catalog = {
	endpoint: 'https://skingroove.myshopify.com/api/2026-10/graphql.json',
	headers: {
		'X-Shopify-Storefront-Access-Token': '8b60165fbe4b7147338f1c0c9cfbc6c4',
	},
}

// Shopify's sample skincare store. The dev server reads it until the Skin Groove
// store has products. https://mock.shop/docs/shop-directory
const sample: Catalog = {
	endpoint: 'https://skincare.mock.shop/api',
	headers: {},
	fakeCollections: (products) =>
		new Map(
			shelves.map(({ id }) => [
				id,
				products
					.filter((product) => hash(`${id}/${product.handle}`) % 3 === 0)
					.map((product) => product.handle),
			]),
		),
}

const catalog = import.meta.env.DEV ? sample : skinGroove

/** A stable stand-in for a random pick, so a reload keeps the sample shelves. */
function hash(text: string) {
	let value = 0

	for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0

	return value
}

// ===== Schemas =====

const money = z.object({
	amount: z.string(),
	currencyCode: z.string(),
})

const image = z.object({
	url: z.url(),
	altText: z.string().nullable(),
	// Shopify leaves the size empty for an image that it does not host.
	width: z.number().nullable(),
	height: z.number().nullable(),
})

const productCard = z.object({
	handle: z.string(),
	title: z.string(),
	vendor: z.string(),
	availableForSale: z.boolean(),
	featuredImage: image.nullable(),
	priceRange: z.object({
		minVariantPrice: money,
		maxVariantPrice: money,
	}),
})

const product = productCard.extend({
	descriptionHtml: z.string(),
	seo: z.object({ description: z.string().nullable() }),
	description: z.string(),
	images: z.object({ nodes: z.array(image) }),
	options: z.array(
		z.object({
			name: z.string(),
			optionValues: z.array(z.object({ name: z.string() })),
		}),
	),
	variants: z.object({
		nodes: z.array(
			z.object({
				id: z.string(),
				title: z.string(),
				availableForSale: z.boolean(),
				price: money,
			}),
		),
	}),
})

export type ProductCard = z.infer<typeof productCard>

export type Product = z.infer<typeof product>

export type Image = z.infer<typeof image>

// ===== Queries =====

const cardFields = `
	handle
	title
	vendor
	availableForSale
	featuredImage { url altText width height }
	priceRange {
		minVariantPrice { amount currencyCode }
		maxVariantPrice { amount currencyCode }
	}
`

const pageInfo = `pageInfo { hasNextPage endCursor }`

// The Storefront API returns at most 250 nodes in one page.
const pageSize = 250

const productsQuery = `query Products($after: String) {
	products(first: ${pageSize}, after: $after, sortKey: TITLE) {
		${pageInfo}
		nodes { ${cardFields} }
	}
}`

const shelfQuery = `query Shelf($handle: String!, $after: String) {
	collection(handle: $handle) {
		products(first: ${pageSize}, after: $after) {
			${pageInfo}
			nodes { handle }
		}
	}
}`

const productQuery = `query Product($handle: String!) {
	product(handle: $handle) {
		${cardFields}
		description
		descriptionHtml
		seo { description }
		images(first: 10) { nodes { url altText width height } }
		options { name optionValues { name } }
		variants(first: 50) {
			nodes { id title availableForSale price { amount currencyCode } }
		}
	}
}`

async function query<T extends z.ZodType>(
	data: T,
	document: string,
	variables: Record<string, string | null> = {},
): Promise<z.infer<T>> {
	const response = await fetch(catalog.endpoint, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...catalog.headers },
		body: JSON.stringify({ query: document, variables }),
	})

	if (!response.ok) {
		throw new Error(`Storefront API returned ${response.status}`)
	}

	const body = z
		.object({
			data: data.optional(),
			errors: z.array(z.object({ message: z.string() })).optional(),
		})
		.parse(await response.json())

	if (body.errors?.length || !body.data) {
		const messages = body.errors?.map((error) => error.message).join('; ')
		throw new Error(`Storefront API error: ${messages ?? 'no data'}`)
	}

	return body.data
}

function page<T extends z.ZodType>(node: T) {
	return z.object({
		pageInfo: z.object({
			hasNextPage: z.boolean(),
			endCursor: z.string().nullable(),
		}),
		nodes: z.array(node),
	})
}

export interface Page<T> {
	pageInfo: { hasNextPage: boolean; endCursor: string | null }
	nodes: T[]
}

/** Follows the cursors of a connection, and returns its nodes in order. */
export async function collectPages<T>(
	fetchPage: (after: string | null) => Promise<Page<T> | null>,
) {
	const nodes: T[] = []

	let after: string | null = null

	for (;;) {
		const current = await fetchPage(after)

		if (!current) return nodes

		nodes.push(...current.nodes)

		if (!current.pageInfo.hasNextPage) return nodes

		after = current.pageInfo.endCursor
	}
}

const productPage = page(productCard)

const handlePage = page(z.object({ handle: z.string() }))

function listProducts() {
	return collectPages(async (after) => {
		const data = await query(
			z.object({ products: productPage }),
			productsQuery,
			{ after },
		)

		return data.products
	})
}

/** Lists the product handles of a collection, or none if it does not exist. */
async function listShelf(handle: string) {
	const products = await collectPages(async (after) => {
		const data = await query(
			z.object({ collection: z.object({ products: handlePage }).nullable() }),
			shelfQuery,
			{ handle, after },
		)

		return data.collection?.products ?? null
	})

	return products.map((product) => product.handle)
}

/** Lists every product, and the product handles in each shelf collection. */
export async function listShop() {
	if (catalog.fakeCollections) {
		const products = await listProducts()

		return { products, collections: catalog.fakeCollections(products) }
	}

	const [products, ...shelfHandles] = await Promise.all([
		listProducts(),
		...shelves.map(({ id }) => listShelf(id)),
	])

	return {
		products,
		collections: new Map(
			shelves.map(({ id }, index) => [id, shelfHandles[index] ?? []]),
		),
	}
}

export async function getProduct(handle: string): Promise<Product | null> {
	const data = await query(
		z.object({ product: product.nullable() }),
		productQuery,
		{ handle },
	)

	return data.product
}

// ===== Formatting =====

export function formatMoney({ amount, currencyCode }: z.infer<typeof money>) {
	const value = Number(amount)

	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currencyCode,
		// Whole-dollar prices drop the cents.
		minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
	}).format(value)
}

export function formatPriceRange({
	minVariantPrice,
	maxVariantPrice,
}: ProductCard['priceRange']) {
	const min = formatMoney(minVariantPrice)

	return Number(minVariantPrice.amount) === Number(maxVariantPrice.amount)
		? min
		: `From ${min}`
}

/** Shopify's CDN resizes an image from its `width` query parameter. */
export function imageUrl(source: Image, width: number) {
	const url = new URL(source.url)
	url.searchParams.set('width', String(width))

	return url.href
}

export function imageSrcset(source: Image, widths: number[]) {
	if (source.width === null) {
		return widths
			.map((width) => `${imageUrl(source, width)} ${width}w`)
			.join(', ')
	}

	const sourceWidth = source.width

	const fitting = widths.filter((width) => width < sourceWidth)

	return [...fitting, sourceWidth]
		.map((width) => `${imageUrl(source, width)} ${width}w`)
		.join(', ')
}
