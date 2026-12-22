// The filter buttons above the shop grid. Each one shows a Shopify collection
// with the same handle. Sammy picks the products and their order in Shopify.

import type { ProductCard } from './storefront'

export const shelves = [
	{ id: 'best-sellers', label: 'Best Sellers' },
	{ id: 'cleansers', label: 'Cleansers' },
	{ id: 'serums', label: 'Serums' },
	{ id: 'acne-treatments', label: 'Acne Treatments' },
	{ id: 'age-management', label: 'Age Management' },
	{ id: 'moisturizers', label: 'Moisturizers' },
	{ id: 'eye-creams', label: 'Eye Creams' },
	{ id: 'masks', label: 'Masks' },
	{ id: 'spf', label: 'SPF' },
] as const

export type ShelfId = (typeof shelves)[number]['id']

export interface Shelf {
	id: ShelfId
	label: string
	products: ProductCard[]
}

/**
 * Lists the shelves that have products, in button order. A missing or empty
 * collection gets no button.
 */
export function buildShelves(
	products: ProductCard[],
	collections: Map<string, string[]>,
): Shelf[] {
	const byHandle = new Map(products.map((product) => [product.handle, product]))

	return shelves.flatMap(({ id, label }) => {
		const shelved = (collections.get(id) ?? []).flatMap(
			(handle) => byHandle.get(handle) ?? [],
		)

		return shelved.length > 0 ? [{ id, label, products: shelved }] : []
	})
}
