import {
	pickKeys,
	picks,
	questions,
	type PickKey,
} from '@/components/quiz/content'
import { consults } from '@/lib/services'

/** The index of the chosen option for each question, in question order. */
export type Answers = readonly number[]

export interface Match {
	pick: PickKey
	consult: 'consult' | 'acne'
}

export function matchQuiz(answers: Answers): Match {
	const chosen = questions.map((question, index) => {
		const option = question.options[answers[index] ?? -1]

		if (!option) throw new RangeError(`No answer for "${question.id}"`)

		return option
	})

	const score = (key: PickKey) =>
		chosen.reduce((sum, option) => sum + (option.points?.[key] ?? 0), 0)

	// Only a higher score replaces the leader, so a tie keeps pick order.
	const pick = pickKeys.reduce((best, key) =>
		score(key) > score(best) ? key : best,
	)

	return { pick, consult: picks[pick].consult }
}

/** On a phone, a product name longer than this takes two lines. */
const oneLineLimit = 30

const longest = (lines: readonly string[]) =>
	Math.max(...lines.map((line) => line.length))

/** Splits a long product name at the space that makes its two lines most even. */
export function nameLines(name: string): string[] {
	const words = name.split(' ')

	if (name.length <= oneLineLimit || words.length < 2) return [name]

	const splits = words
		.slice(1)
		.map((_, index) => [
			words.slice(0, index + 1).join(' '),
			words.slice(index + 1).join(' '),
		])

	return splits.reduce((best, split) =>
		longest(split) < longest(best) ? split : best,
	)
}

/** Each pick with the consult it books, in pick order, for the result page. */
export const outcomes = pickKeys.map((key) => {
	const pick = picks[key]

	const consult = consults.find((entry) => entry.key === pick.consult)

	if (!consult) throw new Error(`No consult "${pick.consult}" for "${key}"`)

	const lines = nameLines(pick.product)

	return { key, pick, consult, lines, lineChars: longest(lines) }
})
