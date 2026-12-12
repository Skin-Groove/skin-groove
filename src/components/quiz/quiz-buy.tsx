import AddToCart from '@/components/cart/add-to-cart'

import type { PickKey } from './content'
import { useOffer } from './quiz-offers'

/** The price under the product name, for a quiz pick that the shop sells. */
export function QuizPrice({ pick }: { pick: PickKey }) {
	const offer = useOffer(pick)

	return offer && <p className="quiz-buy-price">{offer.price}</p>
}

/** The Add to cart button for a quiz pick that the shop sells. */
export default function QuizBuy({ pick }: { pick: PickKey }) {
	const offer = useOffer(pick)

	if (!offer) return null

	// Each quiz product comes in one size, so the result offers no variant choice.
	const variantId =
		offer.variantId ??
		offer.choices.find((choice) => choice.availableForSale)?.id ??
		null

	return (
		<div className="quiz-buy">
			<AddToCart
				availableForSale={offer.availableForSale}
				choices={[]}
				variantId={variantId}
			/>
		</div>
	)
}
