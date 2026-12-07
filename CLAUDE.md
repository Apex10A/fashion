# CLAUDE.md: "The Rail" (outfit rack store for Nigerian menswear)

A menswear catalogue that behaves like a real clothing rack. Each outfit is a plain shirt plus Ankara trousers, and a small patch of the trouser fabric on the shirt's chest pocket tells you which trousers go with it. Shirts hang on a rod. You push along the rod to browse, pull one out to see it with its matching trousers, turn it around to see the back, and push it back or hang it on a hook to shortlist it. Desktop and mobile.

Owner: Praise Afolabi (Nigerian frontend engineer). Goals: (1) a standout portfolio piece, (2) something sellable to Nigerian fashion sellers (tailors, Ankara and Aso-ebi sellers, Instagram vendors).

## The idea in one paragraph
Nigerian menswear is often sold with Ankara trousers matched to plain shirts. Buyers struggle to see the match in flat WhatsApp photos. This product shows the match: browse a rack of shirts, spot the Ankara patch on the pocket, pull the outfit out and see the trousers. It is menswear only for now.

## Reference (mechanics only)
`/reference` holds screenshots of a store UI I love (a shirt on a hanger with a front/back toggle, a rack of shirts in perspective, editorial italic product names, a counter like 01/08, a hint line "Scroll · Select · Explain", and a model photo that changes outfit as you scroll).
Take the MECHANICS and the calm editorial feel. Do NOT copy its brand, name, layout, copy or colours. Build an original identity (see Brand).

## Stack
Next.js (App Router), TypeScript strict, Tailwind, Framer Motion (`motion`), Supabase (Postgres + Storage), Zod, Vercel. No WebGL in v1. Use CSS 3D transforms (`perspective`, `translateZ`, `rotateY`). Add shaders later only if it clearly earns it.

## Assets (already generated, AI-made demo images)
Raw images live in `/assets/raw` (JPEG), up to 3 garment photos per outfit plus the model photos for "See it on" (see that section), named:
- `01-trousers.jpg` (Ankara trousers on a clip hanger, front)
- `01-shirt-front.jpg` (plain shirt on a hanger, Ankara patch on the chest pocket)
- `01-shirt-back.jpg` (same shirt, back; optional, see Product rule 3)
...and so on for `02` to `06`. There are 6 outfits. 18 images, all supplied. Backgrounds are a plain light grey wall.

### Your job on assets (do this first)
1. Write `scripts/cutout.py` using `rembg` (`pip install "rembg[cpu]" pillow`). For each raw image: remove the background, trim transparent margins, resize to max 900px wide, save as transparent WebP in `public/products/` with the same base name.
2. Keep the hanger and hook in the cut-out. Fine edges matter more than speed.
3. Build `scripts/contact-sheet.py` that tiles all outputs on a checkerboard and a dark background so I can inspect edges. Flag any image with a visibly broken edge (holes, halos, missing hook) and tell me which ones. Do not silently ship bad cut-outs.
4. If the rembg model cannot be downloaded, say so and suggest an alternative instead of faking it.
5. Never edit files in `/assets/raw`. They are originals.

The images are AI-generated demo assets. Show a small "Images are gotten from Gemini" note in the footer (`brand.imageNote`).

## Gestures: each one must DO something
| Gesture (desktop / mobile) | Action | Result |
|---|---|---|
| Scroll or drag along rod / swipe left-right | Browse | Shirts slide along the rod, the nearest one comes forward |
| Click or tap a shirt | Pull out | Shirt lifts off the rod, centres, details panel opens, the matching trousers appear beside it |
| Hover or tap the pocket patch | Match | A thin line or glow links the pocket patch to the trousers and the pattern highlights |
| "Turn around" button, or drag horizontally while pulled out | Flip | Shirt rotates to its back photo |
| Drag down, Esc, or "Back to rail" | Push back | Outfit returns to its slot |
| Tap the hook / "Shortlist" | Save | Outfit hangs on a side hook; shortlist count updates |
| "Order on WhatsApp" | Order | Opens wa.me link with outfit name, size and price prefilled |

If a gesture does not do something useful, cut it.

## Product rules
1. v1 is a CATALOGUE with WhatsApp ordering. No cart, no payments, no inventory sync. Checkout comes only after a real seller asks.
2. An outfit = shirt + trousers sold together as one set. Size picker (shirt size and waist) and price are shown, but "Order" goes to WhatsApp.
3. Every outfit has: name, price (NGN), shirt colour, trouser pattern name, fabric, fit, made-in, sizes, and three images (shirt front, shirt back, trousers). Back image is optional: if missing, the flip shows a "detail side" card (fabric, fit, sizes) instead.
4. Fallback is mandatory: a plain responsive grid shown when `prefers-reduced-motion`, on low-end devices (`navigator.deviceMemory <= 2` and `hardwareConcurrency <= 4`; both, because many capable devices report 4 cores), or when the user taps "Grid view". The grid uses the same data and the same details panel. The switch is visible while browsing (hidden while a set is open, where both views behave the same), and a choice made with it is remembered on that device and overrides detection.
5. Mobile first. Test at 360px width on a throttled connection.
6. Performance: first two shirts eager, others lazy. `next/image`, WebP, max 900px wide. Total first-load images under about 600 KB.
7. Accessibility: the rail is also keyboard-navigable (arrow keys move, Enter pulls out, Esc pushes back); focus rings; alt text per image.
8. WhatsApp link preview and OG image per outfit.

## Brand (placeholder, make it config-driven)
Everything brand-specific lives in `src/brand.ts` (name, tagline, WhatsApp number, currency, palette, fonts, hero copy) so the same build can be re-skinned for each seller. That is how this becomes a product.
Demo label (fictional): "Sade Atelier". Season line: "Harmattan 26 · Six sets, cut to match" (hidden on phones under 640px, where the header has no room). Hint line: "Push the rail · Pull one out · Find its match".
Look: warm off-white wall, soft floor shadow under the rack, one dark rod, a condensed bold display face for headlines, an italic serif for outfit names, a small mono or sans for UI hints. The front set's one-word name (Sunset, Cobalt...) is painted large on the wall behind the rail. Calm and editorial, not loud. The Ankara trousers are the colour; everything else stays quiet so the patterns pop. Do not use Adinkra or Kente (Ghanaian).
Header: on phones the brand and the hook share the first row and the view switch (Rail · Grid, with words) has the second; on wider screens all sit on one row. While a set is open the page reads as that set's page: the view switch gives way to "← All sets" (row two on phones, before the brand on wider screens), the only back control; Esc and drag-down still push back. The header has a fixed height (`--header-h`) so the rail's room slides up under it: header plus rail are exactly one screen.

### The page, top to bottom
1. Rail (or grid): the first screen.
2. "See it on": the model, large and grounded, wearing the set at the front of the rail (see below). Hidden while a set is open: that set's details have their own model switch.
3. How ordering works (three steps, then payment, delivery, fit and exchanges) and the size guide, side by side on wide screens. All copy lives in `brand.ordering` and `brand.sizeGuide`; the demo store's terms and sizes are DEMO values a seller replaces.
4. Footer: city, WhatsApp, Instagram (when set), the AI-images note.
The size pickers have a "Size guide" link that opens the same table in a dialog, so the buyer keeps their place. Esc there closes only the dialog.
No reviews (never invent them), no newsletter, no about-us story: each would make the page longer without answering a buyer's question.

### It must read as a SET, not a shirt
A first-time visitor must see at once that each price buys shirt and trousers together:
- On the rail, the front set's trousers hang just behind its shirt (a peek, same file as the preload, so no extra bytes). Pulling out slides them clear. Shirts to the right of the front one stand further off (`--peek-gap`) so the peek has room.
- Every price is followed by "for the set" (`brand.priceNote`).

## Data model (Supabase)
- `stores`: id, slug, name, whatsapp, currency, theme jsonb
- `outfits`: id, store_id, slug, name, place, price, shirt_colour, trouser_pattern, fabric, fit, made_in, shirt_sizes text[], waist_sizes text[], patch jsonb, sort, published
  - `place`: the one word painted on the wall (e.g. Sunset). `patch`: pocket position on the front photo as fractions {x, y, width, height}, used to draw the match line.
- Schema and policies: `supabase/schema.sql`. Seed: `npm run seed:sql` writes `supabase/seed.sql` from `src/data/seed.ts`; run both in the Supabase SQL editor.
- Demo image URLs point at `public/products`; uploads go to the public Storage bucket `products` as `{slug}/{kind}-{stamp}.webp`. Link previews need JPEG (the preview renderer cannot read WebP): `scripts/og-images.py` makes them in `public/og` for the demo photos, and `/admin` uploads one beside each photo as `.og.jpg`.
- `outfit_images`: id, outfit_id, kind ('shirt_front' | 'shirt_back' | 'trousers' | 'model'), url, width, height
- Shortlist is client-side (localStorage) in v1. The hook sits in the header beside the view switch; saved shirts hang from it and it opens the list. People read it as a cart, so it orders like one: each saved set keeps the sizes chosen in its details panel (and reopening it brings them back), the list shows them and a total, and "Order all on WhatsApp" sends one message (`shortlistMessage` in `src/brand.ts`); sets without sizes go as "sizes to confirm". Once the header scrolls away, a small copy of the hook (with the count) stays in the top-right corner. Adding a set flies a small picture of its shirt from the button into whichever hook is showing and the hook bounces (`src/fly.ts`, a window event HookBar listens to); a screen reader hears "<name> added to your shortlist"; reduced motion skips the flight.
- The WhatsApp number comes from `stores.whatsapp` (falls back to `brand.whatsapp`). Ordering needs both sizes chosen; the message template is `orderMessage` in `src/brand.ts`.
RLS: public read of published rows. Writes via a simple admin route behind Supabase Auth.

### Admin (`/admin`)
- Sign-in is an emailed magic link (Supabase Auth, client side). Admins are the emails in `public.admins`; `supabase/admin.sql` adds that table, `is_admin()`, the write policies and the Storage bucket. RLS is the real guard, not the page.
- Add a set: details, three photos (already cut out; shrunk to 900px WebP in the browser, with a warning if nothing is see-through), and a box dragged around the pocket patch. List: publish/take down, delete (also removes its photos).
- After a change, the `refreshCatalogue` server action checks `is_admin` with the admin's token and calls `updateTag("outfits")`; if that fails the store still catches up within the hour.
- v1 does not edit an existing set: delete and add again. Cutting out backgrounds stays in `scripts/cutout.py`.

### Seed data (6 demo outfits, placeholder names and prices)
Named after the fabric, not places (place names read like neighbourhoods, not clothes). The wall word is the first word of each name; `place` in the data holds it. `supabase/rename-sets.sql` moved the old place-named rows to these names.
| # | Name | Trouser pattern | Shirt | Price (NGN) |
|---|---|---|---|---|
| 01 | Sunset Geo Set | orange and navy geometric | white | 78,000 |
| 02 | Cobalt Crown Set | blue and yellow bold | black | 85,000 |
| 03 | Palm Gold Set | green and gold | cream | 72,000 |
| 04 | Crimson Line Set | red and black | white | 68,000 |
| 05 | Indigo Wave Set | indigo and white | light blue | 74,000 |
| 06 | Wine & Ochre Set | burgundy and mustard | charcoal grey | 92,000 |
Fabric: cotton shirt, Ankara wax-print cotton trousers. Fit: relaxed straight. Made in: Nigeria (demo).

## Components
`Rail` (rod + positioned shirts), `RackItem` (hanger, two faces, pull and flip states), `MatchedTrousers` (appears beside the pulled-out shirt, with the pocket link), `DetailsPanel`, `HookBar` (shortlist), `Counter` (01 / 06), `HintLine`, `GridFallback`, `SeeItOn`, `StoreInfo` (ordering + size guide), `SizeTable`, `SizeGuideButton`, `ViewToggle`, `OrderButton`.

## Motion rules
- Spring physics, not linear tweens. Slight swing (rotateZ 1 to 2 degrees) when a shirt is pushed. Shirts further from the centre are smaller, dimmer and angled.
- The trousers slide in from the side when the shirt is pulled out; they should feel like they were hanging just behind it.
- Nothing animates for longer than about 600 ms except the flip.
- Respect `prefers-reduced-motion`: swap to fades.

## "See it on" section (built after step 8)
A section below the rail, not a view: everyone who scrolls meets it. One man, large (about 88% of the screen tall on desktop) with a soft floor shadow and a tight contact shadow under the shoes, wears the set at the front of the rail; a strip of the six changes him and moves the rail too (both ways; the rail reports where it is heading, not each shirt it passes). Grid view: he wears the set last opened. Beside him: name, price for the set, Shortlist, and "Choose sizes and order", which scrolls up and pulls that set out (sizes are chosen in one place only). Whole sets only, no mix and match. No side or back views: 14 more photos that AI drifts on, and three model photos per set would be too much to ask of sellers. It started as a third view; moved to a section because few would press a third switch button.
- An open set (rail or grid) has a "See it on the model" switch in its details, when it has a model photo: he replaces the hanger in the same place (the rail's room grows to nearly a screen), so nobody scrolls away from the sizes to see him. Turn around and the pocket match step aside meanwhile. Opening a set always starts on the hanger. The section below steps aside while a set is open.
- Photos: `assets/raw/00-model.jpg` (base, plain white tee) and `NN-model.jpg` per set, all the same size, man, pose and framing. AI-generated with Gemini from the base photo. `scripts/cutout.py` keeps model photos full-frame (no trim) so they swap in place and a same-size upload from /admin lines up too.
- Data: each set's photo is an `outfit_images` row with kind `model`, optional in /admin. A set without one shows its shirt beside its trousers instead. The base photo (`brand.model`, white tee) is kept for a future "before" state but not shown now.

## Build order
0. Cut-out script and contact sheet (see Assets). Show me the contact sheet before continuing.
1. Static rail with the 6 shirts, perspective layout, keyboard and drag to browse.
2. Pull out, matched trousers, flip, push back, details panel.
3. Mobile swipe and tap; test on a real phone.
4. Grid fallback plus device detection.
5. Supabase data, seed script, outfit pages and OG images.
6. Shortlist hooks and WhatsApp order.
7. Admin upload route (name, price, 3 photos).
8. Deploy to Vercel; Lighthouse mobile 90 or higher; record a demo video.

## Working rules for Claude
- Plan first (Plan mode) for each build-order step, then implement.
- Commit after each working step.
- Never claim a feature works until it runs in the browser.
- Ask before adding dependencies beyond the stack above.
- Keep this file as the source of truth. If a decision changes, tell me and update it.