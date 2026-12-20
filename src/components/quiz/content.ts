// The questions, the products, and the result copy are Sammy's, sent on
// 2026-12-09. The scoring is a draft for her review. Some product copy goes past
// the appearance-only claims rule in docs/privacy-and-intake.md. The owners
// chose to keep that wording, so do not soften it.

/**
 * Questions 1, 3, and 4 each offer the same four themes in the same order.
 * Questions 2 and 5 only break a close call. A tie goes to the pick that comes
 * first here, so a sensitive answer always wins a tie.
 */
export const pickKeys = ['gentle', 'clarify', 'glow', 'basics'] as const

export type PickKey = (typeof pickKeys)[number]

interface Option {
	label: string
	/** Points toward each pick. The pick with the most points wins. */
	points?: Partial<Record<PickKey, number>>
}

interface Question {
	id: string
	prompt: string
	options: Option[]
}

interface Pick {
	/** A product name, or a kind of product until Sammy names one. */
	product: string
	why: string
	howTo: string
	/** The Shopify product handle. With one, the result shows its price and an Add to cart button. */
	handle?: string
	consult: 'consult' | 'acne'
	/** Why this consult fits the visitor. It names no speaker, so it reads in Sammy's voice or the site's. */
	consultReason: string
}

export const intro = {
	title: 'Skin Groove',
	noScript:
		'The quiz needs JavaScript. Turn it on, or book a consult and Sammy will pick for you.',
}

export const questions: readonly Question[] = [
	{
		id: 'notice',
		prompt: 'What do you notice most about your skin lately?',
		options: [
			{
				label: 'Feels tight, gets red easily, or products sometimes sting',
				points: { gentle: 3 },
			},
			{ label: 'I keep breaking out', points: { clarify: 3 } },
			{ label: 'Looks dull or uneven', points: { glow: 3 } },
			{
				label: 'My skin is mostly fine, but I’m just guessing',
				points: { basics: 3 },
			},
		],
	},
	{
		id: 'routine',
		prompt: 'What does your routine look like most nights?',
		options: [
			{ label: 'Pretty consistent, I have my staples' },
			{
				label: 'I rotate through a bunch of products',
				points: { basics: 1, gentle: 1 },
			},
			{ label: 'I’m good for 3 days, then I forget', points: { basics: 1 } },
			{
				label: 'Depends how my skin’s acting that day',
				points: { gentle: 1 },
			},
		],
	},
	{
		id: 'frustration',
		prompt: 'What frustrates you the most?',
		options: [
			{
				label: 'Never knowing what my skin will tolerate',
				points: { gentle: 3 },
			},
			{
				label: 'Feeling like there’s always a new pimple',
				points: { clarify: 3 },
			},
			{
				label: 'Using products and still feeling like my skin looks blah',
				points: { glow: 3 },
			},
			{
				label: 'Figuring out what to use, when, and in what order',
				points: { basics: 3 },
			},
		],
	},
	{
		id: 'figureOut',
		prompt: 'If you could figure out one thing, what would you pick?',
		options: [
			{
				label: 'How to make my routine actually gentle',
				points: { gentle: 4 },
			},
			{
				label: 'What to focus on when I keep breaking out',
				points: { clarify: 4 },
			},
			{
				label: 'Where to start with dullness or uneven tone',
				points: { glow: 4 },
			},
			{ label: 'What to keep, swap, or skip', points: { basics: 4 } },
		],
	},
	{
		id: 'scan',
		prompt: 'What made you scan?',
		options: [
			{ label: 'Curiosity' },
			{ label: 'My skin is not vibing lately' },
			{
				label: 'I have a million products and still don’t know what I’m doing',
				points: { basics: 1 },
			},
		],
	},
]

export const picks: Record<PickKey, Pick> = {
	gentle: {
		product: 'Corthe Rich M Cream',
		why: 'The most elite barrier cream. It creates an invisible protective seal that prevents moisture loss and strengthens the skin’s natural barrier. Ceramide NP and skin-supportive amino acids help rebuild ceramide levels over time, calm inflammation, and support collagen. Unmatched for dry, sensitive skin.',
		howTo:
			'Apply after serum and before SPF in the morning, and/or as the last step at night.',
		consult: 'consult',
		consultReason:
			'Book a virtual consult to get the rest of your routine, so you can stop guessing and start feeling confident in your skincare.',
	},
	clarify: {
		product: 'GlyMed+ Mattifying Sulfur Masque',
		why: 'This mask is actually the most amazing acne spot treatment! It uses 10% sulfur (one of my favorites for inflamed acne and rosacea) to absorb excess oil, clear congestion, and calm redness. Plus it’s a huge bottle, so it lasts f\u00a0o\u00a0r\u00a0e\u00a0v\u00a0e\u00a0r as a spot treatment!',
		howTo:
			'Use as a spot treatment on active, inflamed breakouts as the last step in your night time routine.',
		consult: 'acne',
		consultReason:
			'Book a virtual consultation to get the rest of your acne routine and your clearing plan.',
	},
	glow: {
		product: 'Dermathod Priming Peel Booster Pads',
		why: 'If you want to glow, look no further! These pads use LHA and PHA (more gentle than AHA and BHA) to penetrate pores, clear congestion, and encourage healthy cell turnover. Controlled, barrier-focused exfoliation that leaves your skin looking like a disco ball.',
		howTo:
			'After cleansing, use the textured side of the pad first, focusing on congested areas. Then use the smooth side to lock everything in. Let dry for a couple of minutes (do not rinse!) before following with a hydrating serum and/or moisturizer. Can be used 2–3 times a week.',
		consult: 'consult',
		consultReason:
			'Book a virtual consult to get the rest of your routine, so you can stop guessing and start feeling confident in your skincare.',
	},
	basics: {
		product: 'Pfect-A Solar Barrier Elixir',
		why: 'You know how we’ve all been wanting a sunscreen that leaves absolutely no white cast on any skin tone, feels as light as a serum, has no sunscreen smell, and gives you an insane glow? Well, this is that sunscreen. It absorbs instantly and doesn’t clog pores!',
		howTo:
			'Apply two fingers’ length of product as the last step of your morning routine. Reapply as needed throughout the day.',
		consult: 'consult',
		consultReason:
			'Book a virtual consult to get the rest of your routine, so you can stop guessing and start feeling confident in your skincare.',
	},
}

export const resultHeadline = 'Sammy recommends'

/** A visitor from a sticker may not know Sammy, so the headline links to the about page. */
export const whoLink = 'Who’s Sammy?'
