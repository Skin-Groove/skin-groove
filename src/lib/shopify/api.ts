// Sends GraphQL requests to the Storefront API. The shop pages call it on the
// Worker, and the cart island calls it from the browser.

import { z } from 'zod'

import { skinGrooveStore } from './store'

const apiVersion = '2026-10'

interface Target {
	endpoint: string
	headers: Record<string, string>
}

type GraphQLValue =
	| string
	| number
	| boolean
	| null
	| readonly GraphQLValue[]
	| { readonly [key: string]: GraphQLValue }

const live: Target = {
	endpoint: `${skinGrooveStore.origin}/api/${apiVersion}/graphql.json`,
	headers: {
		'X-Shopify-Storefront-Access-Token': skinGrooveStore.publicToken,
	},
}

// Shopify's sample skincare store. The dev server reads it until the Skin Groove
// store has products. It also accepts cart mutations.
// https://mock.shop/docs/shop-directory
const sample: Target = {
	endpoint: 'https://skincare.mock.shop/api',
	headers: {},
}

/** True when the dev server reads the sample store instead of Skin Groove. */
export const usesSampleStore = import.meta.env.DEV

const target = usesSampleStore ? sample : live

// A cart request holds the lock that other tabs wait on, so a stalled request
// must fail. The signal also stops the body read.
const requestTimeout = 10_000

export async function query<T extends z.ZodType>(
	data: T,
	document: string,
	variables: Record<string, GraphQLValue> = {},
): Promise<z.infer<T>> {
	const response = await fetch(target.endpoint, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...target.headers },
		body: JSON.stringify({ query: document, variables }),
		signal: AbortSignal.timeout(requestTimeout),
	})

	if (!response.ok) {
		throw new Error(`Storefront API returned ${response.status}`)
	}

	const body = z
		.object({
			data: data.optional(),
			errors: z.array(z.object({ message: z.string() })).optional(),
		})
		.parse(await response.json())

	if (body.errors?.length || !body.data) {
		const messages = body.errors?.map((error) => error.message).join('; ')
		throw new Error(`Storefront API error: ${messages ?? 'no data'}`)
	}

	return body.data
}
