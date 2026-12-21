// Steps through the quiz and shows the match. The answers stay in this page:
// nothing reads them except matchQuiz, and nothing sends or stores them.

import { matchQuiz } from '@/lib/quiz'
import { closeOnBackdrop } from '@/lib/utils/dialog'

/**
 * Screen 0 is the intro, screens 1 to n are the questions, and the screen after
 * the last question is the match. History entries hold the screen number.
 */
type Screen = number

/** A tap moves on by itself after this delay, so the visitor sees the choice land. */
const advanceDelay = 480

const quiz = document.querySelector<HTMLElement>('.quiz')

const intro = quiz?.querySelector<HTMLElement>('.quiz-intro')

const form = quiz?.querySelector<HTMLFormElement>('.quiz-form')

const tracks = quiz?.querySelector<HTMLElement>('.quiz-tracks')

const result = quiz?.querySelector<HTMLElement>('.quiz-result')

const steps = [
	...(form?.querySelectorAll<HTMLFieldSetElement>('.quiz-step') ?? []),
]

const resultScreen = steps.length + 1

let arrowChoice = false

let advanceTimer = 0

let current: Screen = 0

const answers = () =>
	steps.map((step) =>
		Number(step.querySelector<HTMLInputElement>('input:checked')?.value ?? -1),
	)

function showResult() {
	const { pick } = matchQuiz(answers())

	for (const card of result?.querySelectorAll<HTMLElement>('[data-pick]') ??
		[]) {
		card.hidden = card.dataset.pick !== pick
	}
}

function stopAdvance() {
	window.clearTimeout(advanceTimer)
	steps.forEach((step) => step.removeAttribute('data-advancing'))
}

function show(screen: Screen) {
	stopAdvance()
	current = screen

	if (!intro || !form || !tracks || !result) return

	const onStep = screen > 0 && screen < resultScreen

	// Back with the Sammy sheet open hides the result. A modal that stays open
	// leaves the rest of the page inert.
	result.querySelector<HTMLDialogElement>('.quiz-sammy')?.close()
	intro.hidden = screen !== 0
	form.hidden = !onStep
	tracks.hidden = !onStep
	result.hidden = screen !== resultScreen

	steps.forEach((step, index) => {
		step.hidden = index + 1 !== screen
	})
	tracks.querySelectorAll('li').forEach((track, index) => {
		track.toggleAttribute('data-done', index < screen)
		track.toggleAttribute('data-current', index + 1 === screen)
	})

	if (screen === resultScreen) showResult()

	const target = screen === resultScreen ? result : steps[screen - 1]

	target?.focus({ preventScroll: true })
	quiz?.scrollIntoView({ block: 'start' })
}

function go(screen: Screen) {
	history.pushState(screen, '')
	show(screen)
}

function next(step: HTMLFieldSetElement, index: number) {
	const choice = step.querySelector<HTMLInputElement>('input')

	if (choice && !choice.checkValidity()) {
		choice.reportValidity()

		return
	}

	go(index + 2)
}

const start = quiz?.querySelector<HTMLButtonElement>('.quiz-start')

if (start) {
	start.hidden = false
	start.addEventListener('click', () => go(1))
}

steps.forEach((step, index) => {
	step
		.querySelector('[data-back]')
		?.addEventListener('click', () => history.back())

	// An arrow key also changes a radio and fires a click before its keyup, so
	// that click does not move on, and the keyboard user presses Enter instead.
	// Every other click moves on, also one from a screen reader that sends no
	// pointer events.
	step.addEventListener('keyup', () => {
		arrowChoice = false
	})
	step.addEventListener('pointerdown', () => {
		arrowChoice = false
	})
	step.addEventListener('keydown', (event) => {
		arrowChoice = event.key.startsWith('Arrow')
		stopAdvance()

		if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) {
			return
		}

		event.preventDefault()
		next(step, index)
	})
	// A click, not a change, so a tap on the answer that is already chosen,
	// for example after Back, also moves on.
	step.addEventListener('click', (event) => {
		if (arrowChoice || !(event.target instanceof HTMLInputElement)) return
		stopAdvance()
		step.toggleAttribute('data-advancing', true)
		advanceTimer = window.setTimeout(() => {
			if (!step.hidden) next(step, index)
		}, advanceDelay)
	})
})

result?.querySelector('[data-retake]')?.addEventListener('click', () => {
	form?.reset()
	go(1)
})

const sammy = result?.querySelector<HTMLDialogElement>('.quiz-sammy')

if (sammy) {
	result?.querySelectorAll('[data-sammy-open]').forEach((button) => {
		// The sheet takes focus itself, so a tap does not ring the close button.
		button.addEventListener('click', () => {
			sammy.showModal()
			sammy.focus()
		})
	})
	sammy
		.querySelector('[data-sammy-close]')
		?.addEventListener('click', () => sammy.close())
	closeOnBackdrop(sammy, () => sammy.close())
}

/** A screen past the first unanswered question, such as an old result after a retake, falls back to that question. */
function reachable(screen: Screen): Screen {
	const unanswered = answers().findIndex((answer) => answer < 0)

	return unanswered === -1 ? screen : Math.min(screen, unanswered + 1)
}

// A fragment link, such as Contact in the nav, adds an entry that holds null.
// That entry takes the screen that was on view, so the screen stays now, and a
// later Back to the entry shows that screen again.
window.addEventListener('popstate', (event) => {
	if (event.state === null) {
		history.replaceState(current, '')

		return
	}

	const screen = reachable(Number(event.state))

	history.replaceState(screen, '')
	show(screen)
})

// A reload starts over, because the form forgets its answers. A visitor who
// skips the intro still gets it as the history entry behind the first question,
// so Back shows what the quiz is instead of leaving the site.
history.replaceState(0, '')

if (quiz?.dataset.skipIntro !== undefined) go(1)
