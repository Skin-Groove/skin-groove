import { describe, expect, test } from 'vite-plus/test'

import { collectPages, type Page } from './storefront'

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
