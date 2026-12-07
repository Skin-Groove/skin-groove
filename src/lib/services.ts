// Copy from Sammy, the founder. Keep her wording. Cal.com holds its own copy of
// each name, length, and price, so change both together.

import type { IntakeFormKey } from './intake.ts'

export const calUser = 'sammymintzer'

interface Service {
	name: string
	/** The Cal.com event slug. The event titles changed, but the slugs kept their first names. */
	slug: string
	/** The length that Sammy quotes to clients. Cal.com books the top of the range. */
	duration: string
	price: string
	/** The first sentence of Sammy's description. */
	summary: string
	note?: string
}

export const services = {
	consult: {
		name: 'Find Your Groove',
		slug: 'virtual-skin-consultation',
		duration: '30–45 min',
		price: '$50',
		summary:
			'A virtual skincare consult for anyone who’s ready to stop guessing and start feeling confident in their routine.',
		note: 'If breakouts are your main concern, book the Acne Track so we have more time to talk through your skin history and build a routine around it.',
	},
	acne: {
		name: 'The Acne Track',
		slug: 'virtual-acne-consultation',
		duration: '45–60 min',
		price: '$75',
		summary:
			'A virtual consult for anyone who wants to understand their breakouts and know what to do about them.',
	},
	followUp: {
		name: 'Tune-Up',
		slug: 'virtual-skin-follow-up',
		duration: '20–30 min',
		price: '$25',
		summary: 'A quick follow-up for existing clients.',
	},
} as const satisfies Record<IntakeFormKey, Service>

/**
 * Service names are proper nouns in Title Case. Inside a sentence, a leading
 * "The" drops to "the", as in "Book the Acne Track".
 */
export const inSentence = (name: string) => name.replace(/^The /, 'the ')

/** The Cal.com embed path of an event, for example `sammymintzer/virtual-skin-follow-up`. */
const calLink = (key: IntakeFormKey) => `${calUser}/${services[key].slug}`

/** The consults that anyone can book from the site, in record order. */
export const consults = [
	{
		key: 'consult',
		side: 'Side A',
		calLink: calLink('consult'),
		...services.consult,
	},
	{ key: 'acne', side: 'Side B', calLink: calLink('acne'), ...services.acne },
] as const

/** The Tune-Up event is hidden on Cal.com. Only past clients get this link. */
export const followUpBookingUrl = `https://cal.com/${calLink('followUp')}`
