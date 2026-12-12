import { useId, useState } from 'react'

import type { Choice } from '@/lib/shopify/offer'
import { cn } from '@/lib/utils/ui'

import { addItem, useCart } from './cart-store'

import './cart.css'

interface Props {
	/** The variants to choose from. Empty for a product with no options. */
	choices: Choice[]
	/** The only variant of a product with no options. */
	variantId: string | null
	availableForSale: boolean
}

/** The variant choice and the Add to cart button on a product page and the quiz result. */
export default function AddToCart({
	choices,
	variantId,
	availableForSale,
}: Props) {
	const { ready, busy, error, open } = useCart()
	const name = useId()

	const [chosen, setChosen] = useState(
		() => choices.find((choice) => choice.availableForSale)?.id ?? null,
	)

	const target = choices.length > 0 ? chosen : variantId
	const disabled = !availableForSale || !target || !ready || busy

	return (
		<>
			{choices.length > 0 && (
				<fieldset className="shop-options">
					<legend className="sr-only">Options</legend>
					{choices.map((choice) => (
						<label key={choice.id}>
							<input
								checked={choice.id === chosen}
								disabled={!choice.availableForSale}
								name={name}
								onChange={() => setChosen(choice.id)}
								type="radio"
								value={choice.id}
							/>
							<span>{choice.title}</span>
							<span>{choice.availableForSale ? choice.price : 'Sold out'}</span>
						</label>
					))}
				</fieldset>
			)}
			<button
				className={cn('gv-pill', 'shop-add')}
				disabled={disabled}
				onClick={() => {
					if (target) void addItem(target)
				}}
				type="button"
			>
				{!availableForSale ? 'Sold out' : busy ? 'Adding…' : 'Add to cart'}
			</button>
			{error && !open && (
				<p className="shop-add-error" role="alert">
					{error}
				</p>
			)}
		</>
	)
}
