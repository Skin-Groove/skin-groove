import { useEffect, useId, useRef } from 'react'

import type { CartLine } from '@/lib/shopify/cart'
import {
	defaultVariantTitle,
	formatMoney,
	imageSrcset,
	imageUrl,
} from '@/lib/shopify/format'
import { isBackdropClick } from '@/lib/utils/dialog'
import { cn } from '@/lib/utils/ui'

import {
	checkout,
	removeLine,
	setOpen,
	stepQuantity,
	useCart,
} from './cart-store'
import { Icon } from './icon'

import './cart.css'

/** The cart button for the nav, and the cart panel that it opens. */
export default function CartIsland() {
	const { cart, ready, stale, busy, error, notice, open } = useCart()
	const dialog = useRef<HTMLDialogElement>(null)
	const titleId = useId()

	const count = cart?.totalQuantity ?? 0
	const lines = cart?.lines.nodes ?? []

	// Escape closes the cart through onCancel.
	useEffect(() => {
		const element = dialog.current

		if (!element) return

		const closeOnBackdrop = (event: MouseEvent) => {
			if (isBackdropClick(event, element)) setOpen(false)
		}

		element.addEventListener('click', closeOnBackdrop)

		return () => element.removeEventListener('click', closeOnBackdrop)
	}, [])

	useEffect(() => {
		const element = dialog.current

		if (!element) return

		if (open) {
			delete element.dataset.closing

			if (!element.open) element.showModal()

			return
		}

		if (!element.open) return

		// Safari cannot animate a dialog out of the top layer, so the panel slides
		// out while still open, and closes when the slide ends.
		let reopened = false
		element.dataset.closing = ''

		// A canceled slide, for example after a motion setting changes, still
		// closes the dialog, unless the cart opened again.
		void Promise.allSettled(
			element.getAnimations().map((slide) => slide.finished),
		).then(() => {
			if (reopened) return

			delete element.dataset.closing
			element.close()
		})

		return () => {
			reopened = true
		}
	}, [open])

	return (
		<>
			<button
				aria-haspopup="dialog"
				aria-label={count > 0 ? `Cart, ${count} items` : 'Cart'}
				className="shop-cart-button"
				onClick={() => setOpen(true)}
				type="button"
			>
				<Icon name="bag" />
				<span className="shop-cart-button-label">Cart</span>
				{ready && count > 0 && (
					<span aria-hidden="true" className="shop-cart-count">
						{count}
					</span>
				)}
			</button>
			<dialog
				aria-busy={busy}
				aria-labelledby={titleId}
				className="shop-cart"
				closedby="any"
				onCancel={(event) => {
					event.preventDefault()
					setOpen(false)
				}}
				onClose={() => setOpen(false)}
				ref={dialog}
			>
				<div className="shop-cart-head">
					<h2 id={titleId}>Your cart</h2>
					<button
						aria-label="Close cart"
						className="shop-cart-close"
						onClick={() => setOpen(false)}
						type="button"
					>
						<Icon name="x" />
					</button>
				</div>
				{error && (
					<p className="shop-cart-error" role="alert">
						{error}
					</p>
				)}
				{notice && <output className="shop-cart-error">{notice}</output>}
				{!ready && !cart ? (
					<p className="shop-cart-empty">Loading your cart…</p>
				) : lines.length === 0 ? (
					<div className="shop-cart-empty">
						<p>Your cart is empty.</p>
						<a className="gv-pill" href="/shop">
							Browse the shelf
						</a>
					</div>
				) : (
					<>
						<ul className="shop-cart-lines">
							{lines.map((line) => (
								<Line
									busy={busy || !ready || stale}
									key={line.id}
									line={line}
								/>
							))}
						</ul>
						<div className="shop-cart-foot">
							<p className="shop-cart-subtotal">
								<span>Subtotal</span>
								{cart && <span>{formatMoney(cart.cost.subtotalAmount)}</span>}
							</p>
							<p className="shop-cart-fine">
								Shipping and tax are added at checkout.
							</p>
							{cart && (
								<a
									aria-disabled={stale}
									className={cn('gv-pill', 'shop-cart-checkout')}
									href={cart.checkoutUrl}
									onClick={(event) => {
										// A quantity change can still be on its way to Shopify.
										event.preventDefault()
										void checkout()
									}}
								>
									Check out
								</a>
							)}
						</div>
					</>
				)}
			</dialog>
		</>
	)
}

function Line({ line, busy }: { line: CartLine; busy: boolean }) {
	const { merchandise, quantity } = line
	const { product, image } = merchandise
	const href = `/shop/${product.handle}`

	const name =
		merchandise.title === defaultVariantTitle
			? product.title
			: `${product.title}, ${merchandise.title}`

	return (
		<li className="shop-cart-line">
			<a
				aria-hidden="true"
				className="shop-cart-thumb"
				href={href}
				tabIndex={-1}
			>
				{image && (
					<img
						alt=""
						sizes="4.5rem"
						src={imageUrl(image, 160)}
						srcSet={imageSrcset(image, [160, 320])}
					/>
				)}
			</a>
			<div className="shop-cart-info">
				<p className="shop-vendor">{product.vendor}</p>
				<a className="shop-cart-name" href={href}>
					{product.title}
				</a>
				{merchandise.title !== defaultVariantTitle && (
					<p className="shop-cart-variant">{merchandise.title}</p>
				)}
				<div className="shop-cart-quantity">
					<button
						aria-label={`Remove one ${name}`}
						disabled={busy}
						onClick={() => void stepQuantity(line.id, -1)}
						type="button"
					>
						<Icon name="minus" />
					</button>
					<output aria-label={`Quantity of ${name}`}>{quantity}</output>
					<button
						aria-label={`Add one ${name}`}
						disabled={busy}
						onClick={() => void stepQuantity(line.id, 1)}
						type="button"
					>
						<Icon name="plus" />
					</button>
				</div>
			</div>
			<div className="shop-cart-line-end">
				<p className="shop-cart-price">{formatMoney(line.cost.totalAmount)}</p>
				<button
					className="shop-cart-remove"
					disabled={busy}
					onClick={() => void removeLine(line.id)}
					type="button"
				>
					Remove<span className="sr-only"> {name}</span>
				</button>
			</div>
		</li>
	)
}
