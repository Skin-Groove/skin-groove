import { expect, type Page, test } from '@playwright/test'

/** Opens the consult picker from the first Book pill and picks a consult. */
async function bookConsult(page: Page, name: RegExp) {
	await page
		.getByRole('link', { name: /Book a consult/ })
		.first()
		.click()
	await page
		.getByRole('dialog', { name: 'Pick your consult' })
		.getByRole('link', { name })
		.click()
}

test('home page renders its primary content', async ({ page }) => {
	await page.goto('/')
	await expect(
		page.getByRole('heading', { level: 1, name: 'Skin Groove' }),
	).toBeVisible()
	await expect(
		page.getByRole('heading', { name: 'Meet Skin Groove' }),
	).toBeAttached()
	await expect(
		page.getByRole('link', { name: /Book a consult/ }).first(),
	).toHaveAttribute('href', /cal\.com\/sammymintzer/)
	await expect(
		page.getByRole('link', { name: 'sammy@skingroove.studio' }),
	).toBeAttached()
	await expect(
		page.getByRole('link', { name: /Take the skin quiz/ }),
	).toHaveAttribute('href', '/quiz')
})

test('home page links to the about page', async ({ page }) => {
	await page.goto('/')
	await page.getByRole('link', { name: 'Meet the founder' }).click()
	await expect(page).toHaveURL(/\/about$/)
	await expect(
		page.getByRole('heading', { level: 1, name: 'Meet the founder' }),
	).toBeVisible()
	await expect(
		page.getByRole('heading', { name: 'What guides the practice' }),
	).toBeAttached()
})

test('booking falls back to Cal.com when the embed is blocked', async ({
	page,
}) => {
	await page.route('**/embed/embed.js', (route) => route.abort())
	await page.route('https://cal.com/**', (route) =>
		route.fulfill({ body: 'Cal.com', contentType: 'text/html' }),
	)
	await page.goto('/')
	await bookConsult(page, /The Acne Track/)
	await expect(page).toHaveURL(
		/cal\.com\/sammymintzer\/virtual-acne-consultation/,
	)
})

test('booking falls back to Cal.com when the popup fails to load', async ({
	page,
}) => {
	await page.route('**/embed/embed.js', (route) =>
		route.fulfill({
			body: `document.body.append(Object.assign(document.createElement('cal-modal-box'), { id: 'failed-modal' }))
document.getElementById('failed-modal').setAttribute('state', 'failed')`,
			contentType: 'text/javascript',
		}),
	)
	await page.route('https://cal.com/**', (route) =>
		route.fulfill({ body: 'Cal.com', contentType: 'text/html' }),
	)
	await page.goto('/')
	await page
		.locator('[data-reveal-ready]')
		.first()
		.waitFor({ state: 'attached' })
	await bookConsult(page, /Find Your Groove/)
	await expect(page).toHaveURL(
		/cal\.com\/sammymintzer\/virtual-skin-consultation/,
		{ timeout: 12_000 },
	)
})

test('booking falls back to Cal.com when the embed throws', async ({
	page,
}) => {
	await page.route('**/embed/embed.js', (route) =>
		route.fulfill({
			body: `window.Cal.ns.consult.q.push = () => { throw new Error('embed failed') }
window.embedReady = true`,
			contentType: 'text/javascript',
		}),
	)
	await page.route('https://cal.com/**', (route) =>
		route.fulfill({ body: 'Cal.com', contentType: 'text/html' }),
	)
	await page.goto('/')
	const book = page.getByRole('link', { name: /Book a consult/ }).first()
	await book.hover()
	await page.waitForFunction(() => 'embedReady' in window)
	await bookConsult(page, /Find Your Groove/)
	await expect(page).toHaveURL(
		/cal\.com\/sammymintzer\/virtual-skin-consultation/,
		{ timeout: 2000 },
	)
})

test('the Book pill opens a picker with each consult', async ({ page }) => {
	await page.goto('/')
	await page
		.getByRole('link', { name: /Book a consult/ })
		.first()
		.click()
	const picker = page.getByRole('dialog', { name: 'Pick your consult' })
	await expect(picker.getByRole('link')).toHaveText([
		/Find Your Groove/,
		/The Acne Track/,
	])
	await page.keyboard.press('Escape')
	await expect(picker).toBeHidden()
})

test('the home link returns to the top of the home page', async ({ page }) => {
	await page.goto('/')
	await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }))
	await page.getByRole('link', { name: 'Skin Groove home' }).click()
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('a new page starts at the top without a scroll animation', async ({
	page,
}) => {
	await page.goto('/#contact')
	await expect
		.poll(() => page.evaluate(() => window.scrollY))
		.toBeGreaterThan(0)
	await page.getByRole('link', { name: 'Meet the founder' }).click()
	await expect(
		page.getByRole('heading', { level: 1, name: 'Meet the founder' }),
	).toBeVisible()
	expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('scrolling before the page finishes loading keeps the position', async ({
	page,
}) => {
	let releaseScripts = () => {}

	const scriptsHeld = new Promise<void>((resolve) => {
		releaseScripts = resolve
	})

	await page.route(
		(url) => /\.(js|tsx?)$/.test(url.pathname),
		async (route) => {
			await scriptsHeld
			await route.continue()
		},
	)
	await page.goto('/', { waitUntil: 'commit' })
	await page.getByRole('heading', { level: 1 }).waitFor()
	await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }))
	releaseScripts()
	await page
		.locator('[data-reveal-ready]')
		.first()
		.waitFor({ state: 'attached' })
	// Scroll anchoring moves the position a little when the styles settle.
	expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(800)
})

test('the back to top button returns to the top of the page', async ({
	page,
}) => {
	await page.goto('/about')
	await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }))
	await page.getByRole('button', { name: 'Back to top' }).click()
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('a hash link reads as current only on its own hash', async ({ page }) => {
	await page.goto('/#contact')
	const footer = page.getByRole('navigation', { name: 'Footer navigation' })
	const contact = footer.getByRole('link', { name: 'Contact' })
	await expect(contact).toHaveAttribute('aria-current', 'page')
	await expect(footer.getByRole('link', { name: 'FAQ' })).not.toHaveAttribute(
		'aria-current',
	)
	await page.getByRole('link', { name: 'Skin Groove home' }).click()
	await expect(page).toHaveURL(/\/$/)
	await expect(contact).not.toHaveAttribute('aria-current')
})

test('the FAQ page groups the questions by topic', async ({ page }) => {
	await page.goto('/faq')
	await expect(page.getByRole('link', { name: 'FAQ' }).first()).toHaveAttribute(
		'aria-current',
		'page',
	)
	await page
		.getByRole('navigation', { name: 'FAQ topics' })
		.getByRole('link', { name: 'Getting started' })
		.click()
	await expect(page).toHaveURL(/\/faq#getting-started$/)
	const question = page.getByText('I have no idea where to start.')
	await question.click()
	await expect(page.getByText('More than okay.')).toBeVisible()
})

test('the sticker link opens the quiz on its first question', async ({
	page,
}) => {
	await page.goto('/scan')
	await expect(
		page.getByRole('group', { name: /What do you notice most/ }),
	).toBeVisible()

	// A tap moves to the next question by itself.
	for (const answer of [
		'I keep breaking out',
		'Pretty consistent, I have my staples',
		'Feeling like there’s always a new pimple',
		'What to focus on when I keep breaking out',
		'Curiosity',
	]) {
		await page.getByText(answer, { exact: true }).click()
	}

	await expect(
		page.getByRole('heading', { name: 'GlyMed+ Mattifying Sulfur Masque' }),
	).toBeVisible()
	await expect(
		page.getByRole('link', { name: 'Book the Acne Track' }),
	).toHaveAttribute('href', /cal\.com\/sammymintzer/)

	await page.getByRole('button', { name: /Who’s Sammy\?/ }).click()
	const sammy = page.getByRole('dialog', { name: 'Sammy' })

	await expect(sammy).toBeVisible()
	await expect(
		sammy.getByRole('link', { name: /Read her full story/ }),
	).toHaveAttribute('href', '/about')
	await page.mouse.click(5, 5)
	await expect(sammy).toBeHidden()
	await expect(
		page.getByRole('heading', { name: 'GlyMed+ Mattifying Sulfur Masque' }),
	).toBeVisible()

	// Back with the sheet open returns to a question that still takes a tap.
	await page.getByRole('button', { name: /Who’s Sammy\?/ }).click()
	await expect(sammy).toBeVisible()
	await page.goBack()
	await page.getByText('Curiosity', { exact: true }).click({ timeout: 3000 })
	await expect(
		page.getByRole('heading', { name: 'GlyMed+ Mattifying Sulfur Masque' }),
	).toBeVisible()
})

test('Back after a retake returns to a question, not the old result', async ({
	page,
}) => {
	const errors: string[] = []

	page.on('pageerror', (error) => errors.push(error.message))
	await page.goto('/scan')

	for (const answer of [
		'I keep breaking out',
		'Pretty consistent, I have my staples',
		'Feeling like there’s always a new pimple',
		'What to focus on when I keep breaking out',
		'Curiosity',
	]) {
		await page.getByText(answer, { exact: true }).click()
	}

	await page.getByRole('button', { name: 'Take the quiz again' }).click()
	await page.goBack()

	await expect(
		page.getByRole('group', { name: /What do you notice most/ }),
	).toBeVisible()
	await expect(
		page.getByRole('heading', { name: 'GlyMed+ Mattifying Sulfur Masque' }),
	).toBeHidden()
	expect(errors).toEqual([])
})

test('a tap on the chosen answer after Back moves on again', async ({
	page,
}) => {
	await page.goto('/scan')
	const notice = page.getByRole('group', { name: /What do you notice most/ })
	const routine = page.getByRole('group', { name: /What does your routine/ })

	await page.getByText('I keep breaking out', { exact: true }).click()
	await expect(routine).toBeVisible()
	await page.goBack()
	await expect(notice).toBeVisible()
	await page.getByText('I keep breaking out', { exact: true }).click()
	await expect(routine).toBeVisible()
})

test('an arrow key choice waits for Enter, and a screen reader activation moves on', async ({
	page,
}) => {
	await page.goto('/scan')
	const notice = page.getByRole('group', { name: /What do you notice most/ })
	const routine = page.getByRole('group', { name: /What does your routine/ })

	await notice.getByRole('radio').first().focus()
	await page.keyboard.press('ArrowDown')
	await expect(notice.getByRole('radio').nth(1)).toBeChecked()
	await expect(notice).toHaveAccessibleDescription('Press Enter to continue')
	await page.waitForTimeout(800)
	await expect(notice).toBeVisible()
	await page.keyboard.press('Enter')
	await expect(routine).toBeVisible()
	// A screen reader can send a click with no pointer events, also after an
	// arrow key.
	await routine.getByRole('radio').first().focus()
	await page.keyboard.press('ArrowDown')
	await routine.getByRole('radio').first().dispatchEvent('click')
	await expect(
		page.getByRole('group', { name: /What frustrates you the most/ }),
	).toBeVisible()
})

test('Back on the first sticker question shows the quiz intro', async ({
	page,
}) => {
	await page.goto('/scan')
	await page.getByRole('button', { exact: true, name: 'Back' }).click()
	await expect(
		page.getByRole('button', { name: 'Start the quiz' }),
	).toBeVisible()
})

test('a hash link keeps the quiz question, and Back to it shows that question', async ({
	page,
}) => {
	await page.goto('/scan')
	await page.getByText('I keep breaking out', { exact: true }).click()
	const routine = page.getByRole('group', { name: /What does your routine/ })

	await expect(routine).toBeVisible()
	// The Contact link in the nav navigates to #contact.
	await page.evaluate(() => {
		location.hash = 'contact'
	})
	await expect(page).toHaveURL(/#contact$/)
	await expect(routine).toBeVisible()

	await page
		.getByText('Pretty consistent, I have my staples', { exact: true })
		.click()
	await expect(routine).toBeHidden()
	await page.goBack()
	await expect(routine).toBeVisible()
})

test.describe('on a narrow screen', () => {
	test.use({ viewport: { width: 320, height: 800 } })

	test('the about title and role each fit on one line', async ({ page }) => {
		await page.goto('/about')

		for (const line of [
			page.getByRole('heading', { level: 1, name: 'Meet the founder' }),
			page.getByText('Sammy · Esthetician and Cosmetologist'),
		]) {
			const lines = await line.evaluate(
				(element) =>
					element.getBoundingClientRect().height /
					Number.parseFloat(getComputedStyle(element).lineHeight),
			)

			expect(lines).toBeLessThan(1.5)
		}
	})

	// `.gv` clips horizontal overflow, so a broken layout cuts text off
	// instead of adding a scrollbar. Decorative rows are aria-hidden.
	for (const path of ['/', '/about', '/faq', '/quiz', '/scan']) {
		test(`no text runs off the screen on ${path}`, async ({ page }) => {
			await page.goto(path)

			const cutOff = await page.evaluate(() =>
				[
					...document.querySelectorAll('h1, h2, h3, p, li, summary, a, button'),
				].flatMap((element) => {
					const box = element.getBoundingClientRect()

					// A long word can also spill out of a box that fits the screen.
					// Screen-reader text clips itself on purpose, so skip clipped boxes.
					const spills =
						element.textContent?.trim() !== '' &&
						getComputedStyle(element).overflowX === 'visible' &&
						element.scrollWidth > element.clientWidth + 1

					const offScreen =
						box.width > 1 &&
						(box.left < -1 || box.right > window.innerWidth + 1 || spills)

					return offScreen && !element.closest('[aria-hidden="true"]')
						? [element.textContent?.trim().slice(0, 40)]
						: []
				}),
			)

			expect(cutOff).toEqual([])
		})
	}

	test('the menu opens, and each way out closes it', async ({ page }) => {
		await page.goto('/')
		const toggle = page.getByRole('button', { name: 'Menu' })
		const menu = page.locator('.gv-nav-menu')

		await toggle.click()
		await expect(toggle).toHaveAttribute('aria-expanded', 'true')
		await expect(menu).toBeVisible()

		await page.keyboard.press('Escape')
		await expect(toggle).toHaveAttribute('aria-expanded', 'false')
		await expect(menu).toBeHidden()

		await toggle.click()
		await menu.getByRole('link', { name: 'Contact' }).click()
		await expect(page).toHaveURL(/#contact$/)
		await expect(toggle).toHaveAttribute('aria-expanded', 'false')
	})
})

test.describe('on a touch screen', () => {
	test.use({ hasTouch: true, isMobile: true })

	test('a tap pauses the gallery and the next tap plays it', async ({
		page,
	}) => {
		await page.goto('/')
		await page
			.locator('[data-reveal-ready]')
			.first()
			.waitFor({ state: 'attached' })
		const gallery = page.locator('.gv-rows')

		const playState = () =>
			gallery
				.locator('.gv-row')
				.first()
				.evaluate((row) => getComputedStyle(row).animationPlayState)

		await gallery.scrollIntoViewIfNeeded()
		await expect.poll(playState).toBe('running')
		await gallery.tap()
		await expect.poll(playState).toBe('paused')
		await gallery.tap()
		await expect.poll(playState).toBe('running')
	})
})

test('shop page lists products or says that they arrive soon', async ({
	page,
}) => {
	const response = await page.goto('/shop')
	expect(response?.status()).toBe(200)
	await expect(
		page.getByRole('heading', { level: 1, name: 'The shelf' }),
	).toBeVisible()
	await expect(
		page
			.getByRole('list', { name: 'All products' })
			.getByRole('link')
			.first()
			.or(page.getByRole('heading', { name: 'The shelf is almost stocked' })),
	).toBeVisible()
})

// The production store has no products yet, so CI skips this test until it does.
test('a product card opens its product page', async ({ page }) => {
	await page.goto('/shop')

	const card = page
		.getByRole('list', { name: 'All products' })
		.getByRole('link')
		.first()

	test.skip((await card.count()) === 0, 'The store has no products yet.')
	const title = await card.getByRole('heading', { level: 2 }).innerText()
	await card.click()
	await expect(page).toHaveURL(/\/shop\/[^/]+$/)
	await expect(
		page.getByRole('heading', { level: 1, name: title }),
	).toBeVisible()
})

// Browsers without closedby support close the cart through the island script.
test('a tap outside the cart closes it', async ({ page }) => {
	await page.goto('/quiz')
	const cart = page.getByRole('dialog', { name: 'Your cart' })

	await page.locator('dialog.shop-cart').evaluate((dialog) => {
		dialog.removeAttribute('closedby')
	})
	await page.getByRole('button', { name: /^Cart/ }).click()
	await expect(cart).toBeVisible()

	const box = await cart.boundingBox()

	// A drag from inside the cart, such as a text selection, keeps it open.
	await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
	await page.mouse.down()
	await page.mouse.move(5, 5)
	await page.mouse.up()
	await expect(cart).toBeVisible()
	await page.mouse.click(5, 5)
	await expect(cart).toBeHidden()
})

test('an unknown product returns the 404 page', async ({ page }) => {
	const response = await page.goto('/shop/no-such-product')
	expect(response?.status()).toBe(404)
})
