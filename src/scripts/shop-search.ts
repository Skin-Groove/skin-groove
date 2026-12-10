// Updates the shop results as the client types. The script fetches the
// server-rendered results page and swaps in its filters, summary, and grid, so
// the search logic lives only on the server and the form still works without
// JavaScript.

const form = document.querySelector<HTMLFormElement>('form.shop-search')

const input = form?.querySelector<HTMLInputElement>('input[name="q"]')

// Long enough to skip the pause between two keystrokes, short enough to feel live.
const typingPause = 250

let timer: ReturnType<typeof setTimeout> | undefined

let pending: AbortController | undefined

function resultsUrl(search: string) {
	const url = new URL('/shop', window.location.origin)
	const trimmed = search.trim()

	if (trimmed) url.searchParams.set('q', trimmed)

	return url
}

/** Replaces the summary line with a message that the search failed. */
function showFailure() {
	const summary = document.querySelector('[data-shop-swap="summary"]')
	const message = document.createElement('p')
	message.className = 'shop-results'
	message.textContent = 'The search did not load. Press Enter to try again.'
	summary?.replaceChildren(message)
}

/**
 * Swaps in the results for a search. If the request fails, a search from the
 * Enter key loads the results page, and a search from typing shows a message.
 */
async function showResults(search: string, { reloadOnFailure = false } = {}) {
	pending?.abort()
	pending = new AbortController()

	const url = resultsUrl(search)

	try {
		const response = await fetch(url, { signal: pending.signal })

		if (!response.ok) throw new Error(`Search returned ${response.status}`)

		const page = new DOMParser().parseFromString(
			await response.text(),
			'text/html',
		)

		const swaps = [
			...document.querySelectorAll<HTMLElement>('[data-shop-swap]'),
		].map((current) => ({
			current,
			next: page.querySelector(
				`[data-shop-swap="${current.dataset.shopSwap}"]`,
			),
		}))

		// A page without the same parts, for example an empty shop, loads in full.
		if (swaps.some(({ next }) => !next)) {
			window.location.assign(url)

			return
		}

		for (const { current, next } of swaps) {
			if (!next) continue

			// A screen reader announces a change inside a live region that stays
			// on the page, so the summary keeps its element and swaps its content.
			if (current.hasAttribute('aria-live')) {
				current.replaceChildren(...next.childNodes)
			} else {
				current.replaceWith(next)
			}
		}

		document.title = page.title
		window.history.replaceState(null, '', `${url.pathname}${url.search}`)
	} catch (error) {
		// A newer search cancels this one.
		if (error instanceof DOMException && error.name === 'AbortError') return

		if (reloadOnFailure) window.location.assign(url)
		else showFailure()
	}
}

input?.addEventListener('input', () => {
	// A request for the old text must not land after the new text.
	pending?.abort()
	clearTimeout(timer)
	timer = setTimeout(() => void showResults(input.value), typingPause)
})

// Enter shows the results at once and closes the phone keyboard. The page
// keeps its place instead of reloading.
form?.addEventListener('submit', (event) => {
	if (!input) return

	event.preventDefault()
	clearTimeout(timer)
	input.blur()
	void showResults(input.value, { reloadOnFailure: true })
})
