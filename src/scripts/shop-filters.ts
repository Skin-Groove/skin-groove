// Phones scroll the filter row sideways, so a selected filter near the end
// starts out of view. This scrolls the row to it.

const filters = document.querySelector<HTMLElement>('.shop-filters')

const active = filters?.querySelector<HTMLElement>('[aria-current]')

if (filters && active) {
	const row = filters.getBoundingClientRect()
	const button = active.getBoundingClientRect()

	filters.scrollLeft += button.left - row.left - (row.width - button.width) / 2
}
