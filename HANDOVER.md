# APEX Fitness — developer handover

## Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Required | Notes |
|----------|----------|--------|
| `VITE_SUPABASE_URL` | Yes (for Supabase features) | Project URL from Supabase **Settings → API**. |
| `VITE_SUPABASE_ANON_KEY` | Yes | **anon public** key only — never the `service_role` key in frontend code or env files that ship to browsers. |
| `VITE_WHATSAPP_OWNER` | Optional | E.164 digits for store order WhatsApp (see `src/lib/whatsappOwner.js`). |

There is **no** analytics integration in this repo; if the client adds Google Analytics / Plausible / etc., document new `VITE_*` vars in `.env.example` and this file.

## Supabase

- **Link project**: use the Supabase CLI (`supabase link`) or apply SQL manually in the dashboard SQL editor.
- **Migrations**: SQL files live in `supabase/migrations/`. Apply in timestamp order (e.g. `supabase db push` or paste each file in order in the SQL editor).
- **Owner PIN**: After migrations, set the real PIN in **SQL** (not in `VITE_*`):

  `UPDATE public.private_app_config SET value = 'your_secure_pin' WHERE key = 'occupancy_pin';`

  Replace the default `CHANGE_ME` from the live occupancy migration.

- **Realtime**: Tables added to `supabase_realtime` publication are listed in migrations (`reviews`, `live_occupancy`, `strength_leaderboard`, `recent_joiners`, `member_challenges`).

## Build & deploy

- `npm ci` / `npm install`
- `npm run build` — output in `dist/`
- Production needs the same `VITE_*` values available at build time (Vite embeds them in the client bundle).

## DNS / domain

*(Template — fill in with the client.)*

- **Domain registrar**: _TBD_
- **Hosting** (e.g. Vercel): _TBD_
- **Who updates DNS**: _TBD_

## Items for the client or legal counsel

- Privacy policy, cookie policy, and terms of use (the site collects enquiry data via WhatsApp and may store reviews and operational data in Supabase).
- Image and testimonial rights for trainer photos and marketing copy.
- Whether `DashboardSection` should be included in the public site (it exists under `src/sections/` but is not mounted in `App.jsx` as of handover).
- Replace placeholder Open Graph URL in `index.html` if the production domain differs from the example used there.
