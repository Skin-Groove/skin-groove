// The Skin Groove storefront. `astro.config.ts` also reads this file, so it
// stays free of `import.meta.env`.

export const skinGrooveStore = {
	origin: 'https://skingroove.myshopify.com',
	// Shopify designs the public token for browsers, so the Worker needs no
	// secret, and the cart island sends the same token from the browser. The
	// Storefront API sets no request limit for it.
	publicToken: '8b60165fbe4b7147338f1c0c9cfbc6c4',
}
