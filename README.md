# The Rail

A menswear catalogue that behaves like a clothing rack. Each outfit is a plain shirt with Ankara trousers, and a patch of the trouser fabric on the shirt pocket shows which trousers go with it.

Push along the rod to browse, pull a shirt out to see its matching trousers, turn it around to see the back, hang it on the hook to shortlist it, and order on WhatsApp. A plain grid view is always one tap away, and is chosen automatically for reduced motion and low-end phones.

Built for Nigerian fashion sellers. Everything brand-specific (name, WhatsApp number, palette, fonts, copy) lives in `src/brand.ts`, so one build can be re-skinned per seller. The demo store, "Sade Atelier", is fictional and its photos are AI-generated.

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, Motion, Supabase (Postgres, Auth, Storage), Zod, Vercel. The rack is CSS 3D transforms; no WebGL.

## Run it locally
1. Create a Supabase project. In its SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`, then `supabase/admin.sql` (put your email in its last line first).
2. Copy `.env.example` to `.env.local` and fill in the project URL and anon key from Settings → API.
3. In Supabase, Authentication → URL Configuration, add `http://localhost:3000/admin` to the redirect URLs.
4. `npm install`, then `npm run dev`, and open http://localhost:3000. Sellers add sets at `/admin`.

## Deploy
Import the repository in Vercel, add the environment variables from `.env.example`, and deploy. Then add `https://<your-domain>/admin` to the Supabase redirect URLs.

## Photos
Uploaded photos must already have their backgrounds removed. `scripts/cutout.py` does that with rembg for the demo photos (`npm run cutout`), and `scripts/contact-sheet.py` tiles the results so you can check the edges.

## Project notes
`CLAUDE.md` holds the product rules, data model and build order.
