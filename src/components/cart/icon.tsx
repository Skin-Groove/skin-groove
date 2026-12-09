import bag from '@phosphor-icons/core/assets/bold/handbag-bold.svg?raw'
import minus from '@phosphor-icons/core/assets/bold/minus-bold.svg?raw'
import plus from '@phosphor-icons/core/assets/bold/plus-bold.svg?raw'
import x from '@phosphor-icons/core/assets/bold/x-bold.svg?raw'

const icons = { bag, minus, plus, x }

const paths = Object.fromEntries(
	Object.entries(icons).map(([name, svg]) => [
		name,
		svg.replace(/^<svg[^>]*>|<\/svg>$/g, ''),
	]),
)

/** The React twin of `site/icon.astro`, for the cart islands. */
export function Icon({ name }: { name: keyof typeof icons }) {
	return (
		<svg
			aria-hidden="true"
			dangerouslySetInnerHTML={{ __html: paths[name] ?? '' }}
			fill="currentColor"
			height="1em"
			viewBox="0 0 256 256"
			width="1em"
		/>
	)
}
