// Reads and changes a Shopify cart through the Storefront API. The cart island
// calls these from the browser with the public token.

import { z } from 'zod'

import { query } from './api'
import { image, imageFields, money, moneyFields } from './schema'

// ===== Schemas =====

const cartLine = z.object({
	id: z.string(),
	quantity: z.number(),
	cost: z.object({ totalAmount: money }),
	merchandise: z.object({
		id: z.string(),
		title: z.string(),
		image: image.nullable(),
		product: z.object({
			handle: z.string(),
			title: z.string(),
			vendor: z.string(),
		}),
	}),
})

const cartSchema = z.object({
	id: z.string(),
	checkoutUrl: z.url(),
	totalQuantity: z.number(),
	cost: z.object({ subtotalAmount: money }),
	lines: z.object({ nodes: z.array(cartLine) }),
})

export type Cart = z.infer<typeof cartSchema>

export type CartLine = z.infer<typeof cartLine>

const messages = z.array(z.object({ message: z.string() }))

/** A changed cart, with Shopify's warnings, for example about low stock. */
export interface CartChange {
	cart: Cart
	warnings: string[]
}

// ===== Queries =====

// A cart holds at most 500 lines. The shop sells far fewer products.
const cartFields = `
	id
	checkoutUrl
	totalQuantity
	cost { subtotalAmount { ${moneyFields} } }
	lines(first: 100) {
		nodes {
			id
			quantity
			cost { totalAmount { ${moneyFields} } }
			merchandise {
				... on ProductVariant {
					id
					title
					image { ${imageFields} }
					product { handle title vendor }
				}
			}
		}
	}
`

// Shopify reports a shortage of stock as a warning on a cart that it still
// changes, not as a user error.
const mutationResult = `cart { ${cartFields} } userErrors { message } warnings { message }`

/** Returns the cart, or null after it expires or its checkout completes. */
export async function getCart(id: string) {
	const data = await query(
		z.object({ cart: cartSchema.nullable() }),
		`query Cart($id: ID!) { cart(id: $id) { ${cartFields} } }`,
		{ id },
	)

	return data.cart
}

/** Runs one cart mutation, and returns the cart that it leaves. */
async function mutate(
	name: string,
	parameters: string,
	call: string,
	variables: Parameters<typeof query>[2],
): Promise<CartChange> {
	const data = await query(
		z.object({
			[name]: z.object({
				cart: cartSchema.nullable(),
				userErrors: messages,
				warnings: messages,
			}),
		}),
		`mutation ${parameters} { ${name}${call} { ${mutationResult} } }`,
		variables,
	)

	const result = data[name]

	if (!result?.cart || result.userErrors.length > 0) {
		const errors = result?.userErrors.map((error) => error.message)
		throw new Error(`Cart error: ${errors?.join('; ') || 'no cart'}`)
	}

	return {
		cart: result.cart,
		warnings: result.warnings.map((warning) => warning.message),
	}
}

export function createCart(variantId: string, quantity: number) {
	return mutate(
		'cartCreate',
		'($lines: [CartLineInput!]!)',
		'(input: { lines: $lines })',
		{ lines: [{ merchandiseId: variantId, quantity }] },
	)
}

export function addToCart(cartId: string, variantId: string, quantity: number) {
	return mutate(
		'cartLinesAdd',
		'($cartId: ID!, $lines: [CartLineInput!]!)',
		'(cartId: $cartId, lines: $lines)',
		{ cartId, lines: [{ merchandiseId: variantId, quantity }] },
	)
}

/** Sets the quantity of a line. Quantity 0 removes the line. */
export function setLineQuantity(
	cartId: string,
	lineId: string,
	quantity: number,
) {
	return mutate(
		'cartLinesUpdate',
		'($cartId: ID!, $lines: [CartLineUpdateInput!]!)',
		'(cartId: $cartId, lines: $lines)',
		{ cartId, lines: [{ id: lineId, quantity }] },
	)
}
