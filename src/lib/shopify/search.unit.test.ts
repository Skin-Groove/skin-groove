import { describe, expect, test } from 'vite-plus/test'

import { searchProducts, searchWords } from './search'
import type { Shelf } from './shelf'
import type { ProductCard } from './storefront'

const usd = { amount: '25.0', currencyCode: 'USD' }

function product(fields: Partial<ProductCard> & { handle: string }) {
	return {
		title: '',
		vendor: '',
		productType: '',
		tags: [],
		availableForSale: true,
		featuredImage: null,
		priceRange: { minVariantPrice: usd, maxVariantPrice: usd },
		...fields,
	} satisfies ProductCard
}

const cream = product({
	handle: 'cream',
	title: 'Crème Riche',
	vendor: 'Corthe',
	productType: 'Moisturizer',
})

const mask = product({
	handle: 'mask',
	title: 'Sulfur Masque',
	vendor: 'Glymed',
	tags: ['acne'],
})

const sunscreen = product({ handle: 'sunscreen', title: 'Daily Defense' })

const products = [cream, mask, sunscreen]

const shelves: Shelf[] = [{ id: 'spf', label: 'SPF', products: [sunscreen] }]

const search = (text: string) =>
	searchProducts(products, shelves, text).map(({ handle }) => handle)

describe('searchProducts', () => {
	test('ignores case and accents', () => {
		expect(search('CREME')).toEqual(['cream'])
	})

	test('matches the brand, type, and tags', () => {
		expect(search('glymed')).toEqual(['mask'])
		expect(search('moistur')).toEqual(['cream'])
		expect(search('acne')).toEqual(['mask'])
	})

	test('matches the label of a shelf that holds the product', () => {
		expect(search('spf')).toEqual(['sunscreen'])
	})

	test('needs every word to match', () => {
		expect(search('sulfur glymed')).toEqual(['mask'])
		expect(search('sulfur corthe')).toEqual([])
	})

	test('lists every product for an empty search', () => {
		expect(search('  ')).toEqual(['cream', 'mask', 'sunscreen'])
	})
})

describe('searchWords', () => {
	test('splits on any space and drops empty words', () => {
		expect(searchWords('  Vitamin   C ')).toEqual(['vitamin', 'c'])
	})
})
