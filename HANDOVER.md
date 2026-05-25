# APEX Fitness — developer handover

## Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Required | Notes |
|----------|----------|--------|
| `VITE_SUPABASE_URL` | Yes (for Supabase features) | Project URL from Supabase **Settings → API**. |
| `VITE_SUPABASE_ANON_KEY` | Yes | **anon public** key only — never the `service_role` key in frontend code or env files that ship to browsers. |
| `VITE_WHATSAPP_OWNER` | Optional | E.164 digits for store order WhatsApp (see `src/lib/whatsappOwner.js`). |
| `SUPABASE_URL` | Only for server cron/API | Same project URL, but used by server-side routes (not bundled into the client). |
| `SUPABASE_SERVICE_ROLE_KEY` | Only for server cron/API | **Server-only** key for scheduled jobs (never expose in `VITE_*`). |
| `GYM_TIMEZONE` | Optional | Used by the membership expiry cron if `private_app_config.gym_timezone` is not set. Defaults to `UTC`. |
| `WHATSAPP_CLOUD_ENABLED` | Optional | Set `true` to enable direct WhatsApp sending via Meta Cloud API. |
| `WHATSAPP_CLOUD_ACCESS_TOKEN` | Required for WhatsApp sending | Server-only token for Meta Graph API. |
| `WHATSAPP_CLOUD_PHONE_NUMBER_ID` | Required for WhatsApp sending | The WhatsApp “phone number id” used to send messages. |

There is **no** analytics integration in this repo; if the client adds Google Analytics / Plausible / etc., document new `VITE_*` vars in `.env.example` and this file.

## Supabase

- **Link project**: use the Supabase CLI (`supabase link`) or apply SQL manually in the dashboard SQL editor.
- **Migrations**: SQL files live in `supabase/migrations/`. Apply in timestamp order (e.g. `supabase db push` or paste each file in order in the SQL editor).
- **Owner PIN**: After migrations, set the real PIN in **SQL** (not in `VITE_*`):

  `UPDATE public.private_app_config SET value = 'your_secure_pin' WHERE key = 'occupancy_pin';`

  Replace the default `CHANGE_ME` from the live occupancy migration.

- **Gym timezone (optional)**: The membership expiry cron will prefer this DB value if set:

  `INSERT INTO public.private_app_config (key, value) VALUES ('gym_timezone', 'Asia/Kolkata') ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;`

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
