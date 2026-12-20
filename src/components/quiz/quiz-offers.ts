// Reads the shop offer for each quiz pick. The quiz asks for every pick in one
// request when the page loads, before any answer, so Shopify cannot tell which
// pick the visitor got. See the quiz rule in docs/privacy-and-intake.md.

import { useEffect, useState } from 'react'

import { usesSampleStore } from '@/lib/shopify/api'
import { getOffers, type Offer } from '@/lib/shopify/offer'

import { pickKeys, picks, type PickKey } from './content'

// The dev server reads the sample store, which offers a stand-in for each pick.
const sold = usesSampleStore
	? pickKeys
	: pickKeys.filter((key) => picks[key].handle)

let offers: Promise<Map<PickKey, Offer>> | null = null

// A failed read shows no offer. The result still links to the consult.
function loadOffers() {
	offers ??= getOffers(sold.map((key) => picks[key].handle ?? key))
		.then(
			(list) =>
				new Map(
					sold.flatMap((key, index) => {
						const offer = list[index]

						return offer ? [[key, offer] as const] : []
					}),
				),
		)
		.catch(() => new Map())

	return offers
}

export function useOffer(pick: PickKey) {
	const [offer, setOffer] = useState<Offer | null>(null)

	useEffect(() => {
		let current = true

		void loadOffers().then((loaded) => {
			if (current) setOffer(loaded.get(pick) ?? null)
		})

		return () => {
			current = false
		}
	}, [pick])

	return offer
}
