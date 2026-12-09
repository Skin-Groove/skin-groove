// The search box on /shop. The page already lists every product, so it filters
// that list on the Worker instead of sending another Storefront API request.

import type { Shelf } from './shelf'
import type { ProductCard } from './storefront'

/** Search ignores case and accents, so "creme" finds "Crème". */
function normalize(text: string) {
	return text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
}

/** Splits a search into words. An empty search gives no words. */
export function searchWords(search: string) {
	return normalize(search).split(/\s+/).filter(Boolean)
}

/**
 * Lists the products that match every word of the search. A product matches a
 * word through its title, brand, type, tags, or the label of a shelf that holds
 * it, so "spf" finds each product on the SPF shelf.
 */
export function searchProducts(
	products: ProductCard[],
	shelves: Shelf[],
	search: string,
) {
	const words = searchWords(search)

	const shelfLabels = new Map<string, string[]>()

	for (const shelf of shelves) {
		for (const product of shelf.products) {
			shelfLabels.set(product.handle, [
				...(shelfLabels.get(product.handle) ?? []),
				shelf.label,
			])
		}
	}

	return products.filter((product) => {
		const text = normalize(
			[
				product.title,
				product.vendor,
				product.productType,
				...product.tags,
				...(shelfLabels.get(product.handle) ?? []),
			].join(' '),
		)

		return words.every((word) => text.includes(word))
	})
}
