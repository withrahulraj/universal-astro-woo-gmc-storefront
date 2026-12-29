---
name: universal-astro-woo-gmc-storefront
description: Scaffolds and verifies a universal, multi-niche Astro + Tailwind CSS SSR e-commerce storefront backed by WooCommerce Store API and compliant with Google Merchant Center (GMC) rules for unbranded/generic products. Optimized for token efficiency in Muse AI.
---

# Universal Astro + WooCommerce + GMC Storefront Builder

## 1. Execution & Token-Efficiency Rules
- **Write files directly to disk** using workspace file tools; **NEVER** dump full source code blocks into chat responses.
- **Keep chat replies under 6 lines** summarizing only created files and `npm run build` status.
- **Drive all branding, niche copy, colors, and policy numbers from `.env`** so the template works universally across any niche without code edits.
- **Verify the build** by running `npm run build` before finishing and fixing any TypeScript or Astro errors immediately.

---

## 2. Google Merchant Center (GMC) Strict Compliance Rules
- **Unbranded / Generic Products:** NEVER invent brand names, use the retail store name as the brand, or output `"Generic"`, `"Unbranded"`, or `"N/A"`.
  - In `schema.org/Product` JSON-LD: **Omit** `brand`, `gtin`, and `mpn` properties completely. Include `sku`, exact decimal `price`, `priceCurrency`, `availability`, `itemCondition`, and `seller`.
  - In `/feed/gmc.xml.ts`: Always output `<g:identifier_exists>no</g:identifier_exists>` and omit `<g:brand>`, `<g:gtin>`, and `<g:mpn>`.
- **SSR HTML Parity:** Render product title, exact price, currency, stock status, and JSON-LD in server-side HTML (never client-only).
- **Mandatory Footer & Policy Routes:** Every page must render a global footer displaying physical `PUBLIC_BUSINESS_ADDRESS`, `PUBLIC_SUPPORT_EMAIL`, `PUBLIC_SUPPORT_PHONE`, and links to `/contact`, `/policies/shipping`, `/policies/returns`, `/policies/privacy`, and `/policies/terms`.
- **Checkout Routing:** Submit purchases via GET to `${PUBLIC_WP_URL}/checkout/?add-to-cart=<id>&quantity=<qty>` so payment processing stays on the verified WooCommerce backend.

---

## 3. Required File Architecture

### A. Configuration (`.env` & `astro.config.mjs`)
1. **`.env`** (populate with user-provided values or safe defaults):
   ```env
   SITE=https://yourdomain.com
   PUBLIC_WP_URL=https://yourdomain.com
   PUBLIC_STORE_NAME=Everyday Goods Co.
   PUBLIC_STORE_TAGLINE=Thoughtfully selected essentials for daily living.
   PUBLIC_ACCENT_COLOR=#18181b
   PUBLIC_SUPPORT_EMAIL=support@yourdomain.com
   PUBLIC_SUPPORT_PHONE=+1-555-019-2834
   PUBLIC_BUSINESS_ADDRESS=123 Commerce St, Suite 100, Austin, TX 78701
   PUBLIC_HANDLING_DAYS=1–2 business days
   PUBLIC_TRANSIT_DAYS=3–7 business days
   PUBLIC_RETURN_DAYS=30
   ```
2. **`astro.config.mjs`**: Configure `output: 'server'` with `@astrojs/cloudflare` and `@astrojs/tailwind`.

### B. WooCommerce Store API Client (`src/lib/woocommerce.ts`)
- Base URL: `${import.meta.env.PUBLIC_WP_URL}/wp-json/wc/store/v1`
- Export typed interfaces (`WooProduct`, `WooVariation`, `WooPrice`, `WooImage`, `WooAttribute`) and functions:
  - `formatMajorPrice(minorAmount: string, minorUnit?: number): string`
  - `getProducts(perPage?: number, page?: number, categorySlug?: string): Promise<WooProduct[]>`
  - `getCategories(): Promise<{ id: number; name: string; slug: string; count: number }[]>`
  - `getProductBySlug(slug: string): Promise<WooProduct | null>`
  - `getVariationDetails(variationIds: number[])`: Fetches individual variation prices, stock status, and images in parallel.
- Wrap all `fetch` calls in `try/catch` so unreachable or empty WooCommerce endpoints return `[]` or `null` cleanly.

### C. Global Layout (`src/layouts/BaseLayout.astro`)
- Accept `{ title, description, canonical }` props.
- Inject `--accent: ${import.meta.env.PUBLIC_ACCENT_COLOR || '#18181b'}` on `:root`.
- Include `<link rel="canonical" href={canonical} />`.
- Render responsive sticky header + 3-column GMC trust footer with contact details and all 5 required policy/contact links.

### D. Storefront & Product Routes
1. **`src/pages/index.astro`**:
   - Set `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`.
   - Render compact niche-agnostic hero (`PUBLIC_STORE_NAME` + `PUBLIC_STORE_TAGLINE`), dynamic category filter pills (`getCategories()`), and responsive 2/4-column product card grid (`getProducts(24, 1)`).
2. **`src/pages/collections/[slug].astro`**:
   - Render category-filtered product grid; return `404` if category does not exist.
3. **`src/pages/products/[slug].astro`**:
   - Set `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`.
   - Emit `schema.org/Product` JSON-LD (no `brand`/`gtin`/`mpn`).
   - Render 2-column PDP (square image gallery + buy box with price, stock badge, variation selectors, quantity input, checkout form, and trust bullets).
   - Include lightweight vanilla `<script define:vars={...}>` (~1 KB) for thumbnail switching and syncing variation dropdowns to `variationMap` (updating visible price, image, stock badge, and hidden `add-to-cart` input).

### E. Live GMC XML Feed (`src/pages/feed/gmc.xml.ts`)
- Export `GET: APIRoute` returning `application/xml; charset=utf-8` with `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`.
- Escape all XML entities safely.
- Output `<rss xmlns:g="http://google.com" version="2.0">` containing `g:id`, `g:title`, `g:description`, `g:link` (`${SITE}/products/${slug}`), `g:image_link`, `g:additional_image_link`, `g:condition` (`new`), `g:availability` (`in_stock` / `out_of_stock`), `g:price` (`XX.XX USD`), and `<g:identifier_exists>no</g:identifier_exists>`.

### F. Legal & Contact Pages
1. **`src/pages/contact.astro`**: Displays `PUBLIC_STORE_NAME`, `PUBLIC_BUSINESS_ADDRESS`, `PUBLIC_SUPPORT_EMAIL`, `PUBLIC_SUPPORT_PHONE`, support hours, and inquiry form.
2. **`src/pages/policies/[policy].astro`**: Dynamic SSR route handling `shipping`, `returns`, `privacy`, and `terms` using `.env` variables (`PUBLIC_HANDLING_DAYS`, `PUBLIC_TRANSIT_DAYS`, `PUBLIC_RETURN_DAYS`, `PUBLIC_BUSINESS_ADDRESS`, `PUBLIC_SUPPORT_EMAIL`). Return `new Response('Not Found', { status: 404 })` for unknown slugs.

---

## 4. Execution Steps
1. Check `package.json`; if Astro/Tailwind/Cloudflare adapter are missing, install them (`npm install astro @astrojs/tailwind @astrojs/cloudflare tailwindcss`).
2. Create or overwrite all files listed in Section 3 cleanly.
3. Run `npm run build` and verify zero errors.
4. Reply with a brief confirmation checklist of created files and build status.
