import type { Image, Money } from './schema'

export function formatMoney({ amount, currencyCode }: Money) {
	const value = Number(amount)

	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currencyCode,
		// Whole-dollar prices drop the cents.
		minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
	}).format(value)
}

export function formatPriceRange({
	minVariantPrice,
	maxVariantPrice,
}: {
	minVariantPrice: Money
	maxVariantPrice: Money
}) {
	const min = formatMoney(minVariantPrice)

	return Number(minVariantPrice.amount) === Number(maxVariantPrice.amount)
		? min
		: `From ${min}`
}

/** Shopify's CDN resizes an image from its `width` query parameter. */
export function imageUrl(source: Image, width: number) {
	const url = new URL(source.url)
	url.searchParams.set('width', String(width))

	return url.href
}

export function imageSrcset(source: Image, widths: number[]) {
	if (source.width === null) {
		return widths
			.map((width) => `${imageUrl(source, width)} ${width}w`)
			.join(', ')
	}

	const sourceWidth = source.width

	const fitting = widths.filter((width) => width < sourceWidth)

	return [...fitting, sourceWidth]
		.map((width) => `${imageUrl(source, width)} ${width}w`)
		.join(', ')
}

/** Shopify gives the only variant of a product with no options this title. */
export const defaultVariantTitle = 'Default Title'

/**
 * The Shopify editor pastes in paragraphs that hold only spaces or a stray meta
 * tag. They show as gaps, so this removes each paragraph with no content.
 */
export function dropEmptyParagraphs(html: string) {
	return html.replaceAll(
		/<p\b[^>]*>(?:\s|&nbsp;|<meta\b[^>]*>|<br\b[^>]*>|<\/?(?:span|em|strong)\b[^>]*>)*<\/p>/g,
		'',
	)
}
