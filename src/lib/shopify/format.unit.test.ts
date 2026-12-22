import { describe, expect, test } from 'vite-plus/test'

import {
	dropEmptyParagraphs,
	formatMoney,
	formatPriceRange,
	imageSrcset,
} from './format'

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

describe('dropEmptyParagraphs', () => {
	test.each([
		'<p><meta charset="utf-8"></p>',
		'<p data-pm-slice="1 1 []">\u00A0</p>',
		'<p><span><em><meta charset="utf-8"></em></span></p>',
	])('removes %s', (empty) => {
		expect(dropEmptyParagraphs(`${empty}<p>Serum</p>`)).toBe('<p>Serum</p>')
	})

	test('keeps text that follows a stray meta tag', () => {
		const html = '<p><meta charset="utf-8">Apply nightly.</p>'

		expect(dropEmptyParagraphs(html)).toBe(html)
	})
})
