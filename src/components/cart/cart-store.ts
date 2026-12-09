// The cart state that every cart island on a page shares. Astro gives each
// island its own React root, so the state lives in this module, not in context.

import { useSyncExternalStore } from 'react'

import {
	addToCart,
	type Cart,
	type CartChange,
	createCart,
	getCart,
	setLineQuantity,
} from '@/lib/shopify/cart'

interface CartState {
	cart: Cart | null
	/** False while the cart from the cookie loads. */
	ready: boolean
	/**
	 * True when a reload failed, so the shown quantities can be out of date. A
	 * quantity change sends an absolute number, so changes wait for a fresh cart.
	 */
	stale: boolean
	busy: boolean
	error: string | null
	/** A Shopify warning about the last change, for example low stock. */
	notice: string | null
	open: boolean
}

const initialState: CartState = {
	cart: null,
	ready: false,
	stale: false,
	busy: false,
	error: null,
	notice: null,
	open: false,
}

let state = initialState

const listeners = new Set<() => void>()

function update(patch: Partial<CartState>) {
	state = { ...state, ...patch }

	for (const listener of listeners) listener()
}

// ===== Cookie =====

// A Shopify cart expires within 30 days of its last change. The cookie lasts as
// long, and each visit to the shop renews it.
// https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart
const cookieName = 'cart'

const cookieMaxAge = 30 * 24 * 60 * 60

function readCartId() {
	const prefix = `${cookieName}=`

	const entry = document.cookie
		.split('; ')
		.find((cookie) => cookie.startsWith(prefix))

	if (!entry) return null

	// A cookie with a bad escape counts as no cart, so the shop still works.
	try {
		return decodeURIComponent(entry.slice(prefix.length))
	} catch {
		return null
	}
}

function writeCartId(id: string | null) {
	const value = id ? encodeURIComponent(id) : ''
	const maxAge = id ? cookieMaxAge : 0

	document.cookie = `${cookieName}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax; Secure`
}

// ===== Actions =====

const loadError = 'Your cart did not load. Reload the page to try again.'

const changeError =
	'The change did not finish. Your cart shows what Shopify has now.'

const staleError = 'Your cart did not update. Reload the page to try again.'

// ===== Tabs =====

// Shop pages in other tabs share the cart cookie. A lock runs one cart task at
// a time across the tabs. After a change, a channel tells the other tabs to load
// the cart again. The message carries no cart: it can arrive after a newer
// change, and a load inside the lock always gets the newest cart.
const tabLock = 'skin-groove-cart'

// The server render also loads this module, and Node has BroadcastChannel.
const channel =
	typeof window !== 'undefined' && 'BroadcastChannel' in window
		? new BroadcastChannel('skin-groove-cart')
		: null

channel?.addEventListener('message', () => void load())

function announceChange() {
	channel?.postMessage('changed')
}

function withTabLock(task: () => Promise<void>) {
	// Browsers without Web Locks still run one task at a time in this tab.
	if (!('locks' in navigator)) return task()

	return navigator.locks.request(tabLock, task)
}

// Each task waits for the one before it, so two quick taps cannot race.
let queue = Promise.resolve()

function enqueue(task: () => Promise<void>) {
	const run = queue.then(() => withTabLock(task))
	queue = run.catch(() => undefined)

	return run
}

/** Counts failed changes, so checkout can tell if a change failed while it waited. */
let failures = 0

function load() {
	return enqueue(async () => {
		// A reload after the back-forward cache blocks changes until it ends, so a
		// tap cannot set a quantity from the old cart.
		update({ ready: false })

		const id = readCartId()

		if (!id) {
			update({ cart: null, ready: true, stale: false })

			return
		}

		try {
			const cart = await getCart(id)
			writeCartId(cart?.id ?? null)
			update({ cart, ready: true, stale: false, error: null })
		} catch {
			update({ ready: true, stale: state.cart !== null, error: loadError })
		}
	})
}

/** Runs one cart change. Returns false if the change fails. */
async function change(task: (cart: Cart | null) => Promise<CartChange>) {
	let changed = false

	await enqueue(async () => {
		update({ busy: true, error: null, notice: null })

		try {
			const { cart, warnings } = await task(await currentCart())
			writeCartId(cart.id)
			announceChange()
			update({ cart, busy: false, stale: false, notice: warnings[0] ?? null })
			changed = true
		} catch {
			await reconcile()
			// The count goes up after the error shows, so a checkout that starts
			// during the reload also sees the failure.
			failures += 1
		}
	})

	return changed
}

/**
 * Reloads the cart after a failed change. Shopify can apply a change and still
 * fail to answer, so the shown cart cannot be trusted until it reloads.
 */
async function reconcile() {
	// The cookie names the cart that the failed change used, even when this tab
	// still shows an older cart.
	const id = readCartId() ?? state.cart?.id

	try {
		const cart = id ? await getCart(id) : null
		writeCartId(cart?.id ?? null)
		announceChange()
		update({ cart, busy: false, stale: false, error: changeError })
	} catch {
		update({ busy: false, stale: state.cart !== null, error: staleError })
	}
}

/**
 * Loads the cart that the cookie names. A change calls it inside the tab lock,
 * so the cart includes each change from another tab, even when that tab's
 * message has not arrived yet. A new cart never replaces a cart that exists.
 */
async function currentCart() {
	const id = readCartId()

	return id ? getCart(id) : null
}

export async function addItem(variantId: string) {
	const added = await change(async (cart) => {
		if (!cart) return createCart(variantId, 1)

		try {
			return await addToCart(cart.id, variantId, 1)
		} catch (error) {
			// Start a new cart only when Shopify confirms that the old one expired.
			if (await getCart(cart.id)) throw error

			return createCart(variantId, 1)
		}
	})

	if (added) update({ open: true })
}

/**
 * Adds `step` to the quantity of a line. The task reads the quantity inside the
 * tab lock, so a change from another tab counts. A quantity of 0 removes the line.
 */
export function stepQuantity(lineId: string, step: number) {
	return change(async (cart) => {
		const line = cart?.lines.nodes.find(({ id }) => id === lineId)

		if (!cart || !line) throw new Error('No such cart line')

		return setLineQuantity(cart.id, lineId, Math.max(0, line.quantity + step))
	})
}

export function removeLine(lineId: string) {
	return change(async (cart) => {
		if (!cart) throw new Error('No cart')

		return setLineQuantity(cart.id, lineId, 0)
	})
}

let pendingCheckout: Promise<void> | null = null

/**
 * Goes to checkout after every queued change reaches Shopify. A second tap
 * shares the pending checkout. Two loops would extend each other's queue
 * without end.
 */
export function checkout() {
	pendingCheckout ??= goToCheckout().finally(() => {
		pendingCheckout = null
	})

	return pendingCheckout
}

/**
 * Each pass loads the cart inside the tab lock, so a change in another tab also
 * finishes first, and checkout uses the cart that the cookie names.
 */
async function goToCheckout() {
	const failuresBefore = failures

	// A tap while checkout waits queues another change, so load again until no
	// new task joins the queue.
	let tail: Promise<void>

	do {
		void load()
		tail = queue
		await tail
	} while (tail !== queue)

	// A change that failed while checkout waited stops it, so the client sees the
	// error and the reloaded cart first. The load cleared the error of the failed
	// change, so it shows again. A second tap goes on to checkout.
	if (failures !== failuresBefore) {
		if (state.error === null) update({ error: changeError })

		return
	}

	const { cart, stale } = state

	if (cart && cart.totalQuantity > 0 && !stale) {
		window.location.assign(cart.checkoutUrl)
	}
}

export function setOpen(open: boolean) {
	if (open) {
		update({ open })

		// A cart that did not load tries again, so a short network fault does not
		// keep the controls disabled.
		if (state.stale || (state.ready && !state.cart && readCartId())) {
			void load()
		}

		return
	}

	// The error of a stale cart stays, because it explains the disabled controls.
	update({ open, error: state.stale ? state.error : null, notice: null })
}

// ===== Hook =====

let started = false

function subscribe(listener: () => void) {
	listeners.add(listener)

	if (!started) {
		started = true
		void load()
		// A page from the back-forward cache keeps the old cart, for example after
		// the client returns from checkout.
		window.addEventListener('pageshow', (event) => {
			if (event.persisted) void load()
		})
	}

	return () => listeners.delete(listener)
}

export function useCart() {
	return useSyncExternalStore(
		subscribe,
		() => state,
		() => initialState,
	)
}
