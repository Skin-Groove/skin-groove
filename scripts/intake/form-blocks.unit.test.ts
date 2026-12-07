import { describe, expect, test } from 'vite-plus/test'

import { FormBuilder } from './form-blocks.ts'

describe('a renamed option', () => {
	test('keeps the UUID of its earlier text', () => {
		const before = new FormBuilder('test').choice('size', 'Size', ['Small — 1'])

		const after = new FormBuilder('test').choice(
			'size',
			'Size',
			['Small (1)'],
			{
				renamed: { 'Small (1)': 'Small — 1' },
			},
		)

		expect(after.options.get('Small (1)')).toBe(before.options.get('Small — 1'))
	})

	test('cannot share a UUID with another option', () => {
		const form = new FormBuilder('test')

		expect(() =>
			form.choice('size', 'Size', ['Large', 'Small'], {
				renamed: { Large: 'Small' },
			}),
		).toThrow('gives two options the same UUID')
	})
})
