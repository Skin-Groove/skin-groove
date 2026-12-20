// What a page needs to sell one product: its price and the variants that the
// Add to cart control offers. The quiz reads offers from the browser, so this
// module stays free of the catalog code in storefront.ts.

import { z } from 'zod'

import { query, usesSampleStore } from './api'
import { defaultVariantTitle, formatMoney, formatPriceRange } from './format'
import { money, moneyFields } from './schema'

const variant = z.object({
	id: z.string(),
	title: z.string(),
	availableForSale: z.boolean(),
	price: money,
})

const offerProduct = z.object({
	handle: z.string(),
	availableForSale: z.boolean(),
	priceRange: z.object({
		minVariantPrice: money,
		maxVariantPrice: money,
	}),
	variants: z.object({ nodes: z.array(variant) }),
})

type OfferProduct = z.infer<typeof offerProduct>

export interface Choice {
	id: string
	title: string
	availableForSale: boolean
	/** The formatted price, or null when every variant costs the same. */
	price: string | null
}

const offerFields = `
	handle
	availableForSale
	priceRange {
		minVariantPrice { ${moneyFields} }
		maxVariantPrice { ${moneyFields} }
	}
	variants(first: 50) {
		nodes { id title availableForSale price { ${moneyFields} } }
	}
`

export interface Offer {
	handle: string
	price: string
	availableForSale: boolean
	/** The variants to choose from. Empty for a product with no options. */
	choices: Choice[]
	/** The only variant of a product with no options. */
	variantId: string | null
}

export function toOffer(product: OfferProduct): Offer {
	const variants = product.variants.nodes

	const onlyVariant =
		variants.length === 1 && variants[0]?.title === defaultVariantTitle
			? variants[0]
			: null

	const pricesVary =
		product.priceRange.minVariantPrice.amount !==
		product.priceRange.maxVariantPrice.amount

	return {
		handle: product.handle,
		price: formatPriceRange(product.priceRange),
		availableForSale: product.availableForSale,
		choices: onlyVariant
			? []
			: variants.map((entry) => ({
					id: entry.id,
					title: entry.title,
					availableForSale: entry.availableForSale,
					price: pricesVary ? formatMoney(entry.price) : null,
				})),
		variantId: onlyVariant?.id ?? null,
	}
}

/**
 * Reads the offers for the given handles in one request, in handle order. A
 * handle with no product in the store gives null.
 */
export async function getOffers(handles: readonly string[]) {
	if (handles.length === 0) return []

	// The sample store has none of the Skin Groove handles, so the dev server
	// offers its first products in their place.
	if (usesSampleStore) {
		const data = await query(
			z.object({ products: z.object({ nodes: z.array(offerProduct) }) }),
			`query SampleOffers($first: Int!) {
				products(first: $first) { nodes { ${offerFields} } }
			}`,
			{ first: handles.length },
		)

		return handles.map((_, index) => {
			const product = data.products.nodes[index]

			return product ? toOffer(product) : null
		})
	}

	const aliases = handles.map((_, index) => `p${index}`)

	const data = await query(
		z.record(z.string(), offerProduct.nullable()),
		`query Offers(${aliases.map((alias) => `$${alias}: String!`).join(', ')}) {
			${aliases
				.map(
					(alias) => `${alias}: product(handle: $${alias}) { ${offerFields} }`,
				)
				.join('\n')}
		}`,
		Object.fromEntries(
			aliases.map((alias, index) => [alias, handles[index] ?? '']),
		),
	)

	return aliases.map((alias) => {
		const product = data[alias]

		return product ? toOffer(product) : null
	})
}
