// Storefront API shapes that the catalog and the cart share.

import { z } from 'zod'

export const money = z.object({
	amount: z.string(),
	currencyCode: z.string(),
})

export const image = z.object({
	url: z.url(),
	altText: z.string().nullable(),
	// Shopify leaves the size empty for an image that it does not host.
	width: z.number().nullable(),
	height: z.number().nullable(),
})

export type Money = z.infer<typeof money>

export type Image = z.infer<typeof image>

export const imageFields = 'url altText width height'

export const moneyFields = 'amount currencyCode'
