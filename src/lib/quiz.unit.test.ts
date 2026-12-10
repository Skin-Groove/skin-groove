import { describe, expect, test } from 'vite-plus/test'

import { pickKeys, questions } from '@/components/quiz/content'

import { matchQuiz, nameLines, type Answers } from './quiz'

/** Picks each answer by its label, so a test reads like the quiz. */
function answer(...labels: string[]): Answers {
	return questions.map((question, index) => {
		const choice = question.options.findIndex(
			(option) => option.label === labels[index],
		)

		if (choice === -1) throw new Error(`No option "${labels[index]}"`)

		return choice
	})
}

/** Every way to answer the quiz. */
const everyAnswer = questions.reduce<number[][]>(
	(sets, question) =>
		sets.flatMap((set) => question.options.map((_, index) => [...set, index])),
	[[]],
)

describe('matchQuiz', () => {
	test('sends steady breakouts to a clarifying serum and the Acne Track', () => {
		expect(
			matchQuiz(
				answer(
					'I keep breaking out',
					'Pretty consistent, I have my staples',
					'Feeling like there’s always a new pimple',
					'What to focus on when I keep breaking out',
					'My skin is not vibing lately',
				),
			),
		).toEqual({ pick: 'clarify', consult: 'acne' })
	})

	test('lets the one thing to figure out settle a split', () => {
		expect(
			matchQuiz(
				answer(
					'Looks dull or uneven',
					'Pretty consistent, I have my staples',
					'Figuring out what to use, when, and in what order',
					'Where to start with dullness or uneven tone',
					'Curiosity',
				),
			),
		).toEqual({ pick: 'glow', consult: 'consult' })
	})

	test('lets the routine and scan answers break a close call', () => {
		expect(
			matchQuiz(
				answer(
					'Feels tight, gets red easily, or products sometimes sting',
					'I rotate through a bunch of products',
					'Figuring out what to use, when, and in what order',
					'What to keep, swap, or skip',
					'I have a million products and still don’t know what I’m doing',
				),
			),
		).toEqual({ pick: 'basics', consult: 'consult' })
	})

	// Gentle and glow both score 4 here.
	test('gives a tie to the gentle pick', () => {
		expect(
			matchQuiz(
				answer(
					'Feels tight, gets red easily, or products sometimes sting',
					'I rotate through a bunch of products',
					'Feeling like there’s always a new pimple',
					'Where to start with dullness or uneven tone',
					'Curiosity',
				),
			).pick,
		).toBe('gentle')
	})

	test('reaches every pick', () => {
		const reached = new Set(everyAnswer.map((set) => matchQuiz(set).pick))

		expect([...reached].sort()).toEqual([...pickKeys].sort())
	})

	test('rejects a missing answer', () => {
		expect(() => matchQuiz([0, 0])).toThrow(RangeError)
	})
})

describe('nameLines', () => {
	test('keeps a short name on one line', () => {
		expect(nameLines('Corthe Rich M Cream')).toEqual(['Corthe Rich M Cream'])
	})

	test('splits a long name at the most even space', () => {
		expect(nameLines('Dermathod Priming Peel Booster Pads')).toEqual([
			'Dermathod Priming',
			'Peel Booster Pads',
		])
		expect(nameLines('GlyMed+ Mattifying Sulfur Masque')).toEqual([
			'GlyMed+ Mattifying',
			'Sulfur Masque',
		])
	})
})
