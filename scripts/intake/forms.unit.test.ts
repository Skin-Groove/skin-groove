import { describe, expect, test } from 'vite-plus/test'

import { intakeFormKeys } from '../../src/lib/intake.ts'
import { intakeFormBlocks } from './forms.ts'

describe.each(intakeFormKeys)('the %s form', (key) => {
	const build = intakeFormBlocks[key]

	test('gives each block its own UUID', () => {
		const uuids = build().map((block) => block.uuid)

		expect(new Set(uuids).size).toBe(uuids.length)
	})

	// Tally keys answers by block UUID, so a rebuild must reuse them.
	test('keeps the same UUIDs on each build', () => {
		expect(build().map((block) => block.uuid)).toEqual(
			build().map((block) => block.uuid),
		)
	})

	// Tally keys each answer by option UUID, and the UUID comes from the option
	// text. Before you update this snapshot, confirm that no client answered a
	// changed option.
	test('keeps the option UUIDs that hold answers', () => {
		const options = build()
			.filter((block) =>
				['MULTIPLE_CHOICE_OPTION', 'CHECKBOX'].includes(block.type),
			)
			.map((block) => [block.payload.name, block.uuid, block.payload.text])

		expect(options).toMatchSnapshot()
	})

	test('marks only the last page break as last', () => {
		const pageBreaks = build().filter((block) => block.type === 'PAGE_BREAK')

		expect(pageBreaks).not.toHaveLength(0)
		expect(pageBreaks.map((block) => block.payload.isLast)).toEqual(
			pageBreaks.map((_, index) => index === pageBreaks.length - 1),
		)
	})
})
