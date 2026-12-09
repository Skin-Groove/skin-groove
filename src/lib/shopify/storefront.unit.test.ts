import { describe, expect, test } from 'vite-plus/test'

import {
	collectPages,
	formatMoney,
	formatPriceRange,
	imageSrcset,
	type Page,
} from './storefront'

const usd = (amount: string) => ({ amount, currencyCode: 'USD' })

describe('formatMoney', () => {
	test('drops the cents from whole-dollar prices', () => {
		expect(formatMoney(usd('25.0'))).toBe('$25')
	})

	test('keeps the cents from other prices', () => {
		expect(formatMoney(usd('24.5'))).toBe('$24.50')
	})
})

describe('formatPriceRange', () => {
	test('shows one price when every variant costs the same', () => {
		expect(
			formatPriceRange({
				minVariantPrice: usd('25.0'),
				maxVariantPrice: usd('25.00'),
			}),
		).toBe('$25')
	})

	test('shows the lowest price when the variant prices differ', () => {
		expect(
			formatPriceRange({
				minVariantPrice: usd('25.0'),
				maxVariantPrice: usd('40.0'),
			}),
		).toBe('From $25')
	})
})

describe('imageSrcset', () => {
	test('lists only widths below the source width, then the source width', () => {
		const image = {
			url: 'https://cdn.shopify.com/files/a.png?v=1',
			altText: null,
			width: 768,
			height: 1344,
		}

		expect(imageSrcset(image, [320, 640, 960])).toBe(
			[
				'https://cdn.shopify.com/files/a.png?v=1&width=320 320w',
				'https://cdn.shopify.com/files/a.png?v=1&width=640 640w',
				'https://cdn.shopify.com/files/a.png?v=1&width=768 768w',
			].join(', '),
		)
	})
})

describe('imageSrcset with no source size', () => {
	test('lists every width', () => {
		const image = {
			url: 'https://cdn.shopify.com/a.jpg',
			altText: null,
			width: null,
			height: null,
		}

		expect(imageSrcset(image, [320, 640])).toBe(
			'https://cdn.shopify.com/a.jpg?width=320 320w, https://cdn.shopify.com/a.jpg?width=640 640w',
		)
	})
})

describe('collectPages', () => {
	test('follows the cursors and keeps the order', async () => {
		const pages = {
			first: { pageInfo: { hasNextPage: true, endCursor: 'b' }, nodes: [1, 2] },
			b: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [3] },
		} satisfies Record<string, Page<number>>

		const cursors: (string | null)[] = []

		const nodes = await collectPages<number>(async (after) => {
			cursors.push(after)

			return after === 'b' ? pages.b : pages.first
		})

		expect(nodes).toEqual([1, 2, 3])
		expect(cursors).toEqual([null, 'b'])
	})

	test('returns no nodes for a missing connection', async () => {
		expect(await collectPages(async () => null)).toEqual([])
	})
})
