import { describe, expect, test } from 'vite-plus/test'

import { buildShelves } from './shelf'
import type { ProductCard } from './storefront'

function card(handle: string): ProductCard {
	const price = { amount: '20.0', currencyCode: 'USD' }

	return {
		handle,
		title: handle,
		vendor: 'Brand',
		productType: '',
		tags: [],
		availableForSale: true,
		featuredImage: null,
		priceRange: { minVariantPrice: price, maxVariantPrice: price },
	}
}

const products = ['gel', 'balm', 'spf', 'serum'].map(card)

const layout = (collections: Record<string, string[]>) =>
	buildShelves(products, new Map(Object.entries(collections))).map((shelf) => [
		shelf.id,
		shelf.products.map((product) => product.handle),
	])

describe('buildShelves', () => {
	test('lists the shelves in button order, with the collection order', () => {
		expect(
			layout({
				spf: ['spf'],
				cleansers: ['balm', 'gel'],
				'best-sellers': ['serum', 'gel'],
			}),
		).toEqual([
			['best-sellers', ['serum', 'gel']],
			['cleansers', ['balm', 'gel']],
			['spf', ['spf']],
		])
	})

	test('skips other collections, empty shelves, and unlisted products', () => {
		expect(
			layout({
				frontpage: ['gel'],
				serums: [],
				'eye-creams': ['hidden-draft'],
				moisturizers: ['hidden-draft', 'balm'],
			}),
		).toEqual([['moisturizers', ['balm']]])
	})
})
