# Skin Groove

The website for Skin Groove, a virtual esthetics practice. Built with Astro,
Tailwind CSS 4, and Vite+.

Production: https://skingroove.studio

## Local development

Install [mise](https://mise.jdx.dev/getting-started.html), then run:

```sh
mise trust
mise run bootstrap
```

[Pitchfork](https://pitchfork.jdx.dev) starts the dev server when you enter the
project directory. Without Pitchfork, run `vp run dev`. This command fails if
the Pitchfork daemon already holds the port.

| Command                             | Purpose                                 |
| ----------------------------------- | --------------------------------------- |
| `vp run check`                      | Run format, lint, and type checks       |
| `vp run test:unit`                  | Run unit tests                          |
| `vp run build`                      | Build the site into `dist/`             |
| `vp run preview`                    | Serve `dist/` after a build, on :8787   |
| `BASE_URL=<url> vp run e2e`         | Run smoke tests against a running site  |
| `BASE_URL=<url> vp run test:visual` | Compare a running site with screenshots |

## Hosting

Merging to `main` deploys the site. Each pull request gets its own Preview link.
Smoke tests run on a local build for each pull request, and on the live site
after a merge.

To deploy from your machine, run `pnpm exec varlock run -- vp run deploy`. This
needs the Cloudflare token in `.env.local`.

These commands are set in the Cloudflare dashboard, under the Worker's build
settings:

| Setting                   | Command                      |
| ------------------------- | ---------------------------- |
| Build                     | `pnpm run build`             |
| Deploy                    | `pnpm exec wrangler deploy`  |
| Non-production deployment | `pnpm exec wrangler preview` |

## Domain and DNS

Porkbun is the registrar, so renew the domain there. Cloudflare hosts DNS, so
change records there.

| Address                  | Destination                        |
| ------------------------ | ---------------------------------- |
| `skingroove.studio`      | The website, on Cloudflare Workers |
| `www.skingroove.studio`  | Redirects to `skingroove.studio`   |
| `shop.skingroove.studio` | The Shopify store                  |
| Email                    | Google Workspace                   |

The `www` redirect and the redirect from http to https are Cloudflare settings,
not code.

## Environment variables

[Varlock](https://varlock.dev) manages environment variables, and `.env.schema`
documents each one. Local secrets live in `.env.local`, encrypted with
`varlock encrypt`. The build needs no secrets.

## Visual baselines

`vp run test:visual` compares `/`, `/about`, `/faq`, and `/logo` with the
screenshots in `e2e/__screenshots__`. Screenshots depend on the OS and fonts, so
record them only on the `ubuntu-24.04` CI runner. Never commit local
screenshots.

If a screenshot changes, the `test-visual` job fails and uploads two artifacts:

- `visual-test-report` shows each image diff.
- `visual-baselines` holds a full set of new screenshots.

If the change is intentional, extract `visual-baselines` into
`e2e/__screenshots__` and commit the result.

## Integrations

- **Booking:** [Cal.com](https://cal.com/sammymintzer). The Book buttons open a
  picker with the skin and acne consultations. The Cal.com Stripe app takes the
  consultation payment.
- **Shop:** Shopify. `/shop` and each product page read the Headless channel
  through the Storefront API on each request. Publish a product to the Headless
  channel to show it on the site. The filter buttons above the products each
  show the Shopify collection with the same handle: `best-sellers`, `cleansers`,
  `serums`, `acne-treatments`, `age-management`, `moisturizers`, `eye-creams`,
  `masks`, and `spf`. The collection sets the product order. A button with no
  collection or no products is hidden. `src/lib/shopify/shelf.ts` holds the
  list. The dev server shows Shopify's sample skincare store instead, and its
  carts.
- **Cart:** A React island on the shop pages. It calls the Storefront API from
  the browser with the public token, so the Worker sees no cart requests. A
  `cart` cookie keeps the Shopify cart ID for 30 days. Check out sends the
  client to the Shopify checkout. Checkout opens when the store password comes
  off.
- **Intake:** Tally Free. The description of each Cal.com event links to the
  [full intake](https://tally.so/r/lae2yB), the
  [acne intake](https://tally.so/r/M1NW5M), or the
  [check-in](https://tally.so/r/RWMe0d). `scripts/intake/forms.ts` defines the
  forms, and Tally emails each submission to the account address. See
  [docs/privacy-and-intake.md](docs/privacy-and-intake.md).
- **Email:** Google Workspace, `sammy@skingroove.studio`.
- **Client emails:** [Resend](https://resend.com), from
  `hello@skingroove.studio` with replies to Sammy. A Cal.com webhook calls
  `/api/cal-webhook`, which sends the intake form after a confirmed consultation
  or acne consultation, the check-in form after a confirmed follow-up, and a
  thank-you after a consultation ends. `src/lib/email` holds the templates. The
  Worker secrets are `CALCOM_WEBHOOK_SECRET` and `RESEND_API_KEY`.
