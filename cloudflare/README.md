# DAR shop back office on Cloudflare

This folder is the DAR Building Materials shop's only backend (Supabase was dropped on 2026-12-05). It is also Olon's template for
every future shop client: copy the folder, give it a new database and photo bucket, done.

| Piece | Cloudflare name | What it does | Old Supabase equivalent |
|---|---|---|---|
| The messenger | **Worker** (`src/index.js`) | Every website and admin request goes through it; it checks the input and who is asking | Supabase API + RPC functions + row level security |
| The notebook | **D1** database (`migrations/`) | Products, categories, brands, orders, messages, settings, staff | Postgres tables |
| The photo room | **R2** bucket | Product photos uploaded from the admin | Supabase Storage |
| The door lock | `staff` + `sessions` tables | Staff sign in with email and password | Supabase Auth |

Cost: $0 on Cloudflare's free plan; at most $5 a month for the whole Olon account if it is ever outgrown.

## On the laptop (nothing goes online)

Needs the **Microsoft Visual C++ Redistributable (x64)** installed on Windows once; Cloudflare's local
simulator does not start without it.

```powershell
cd cloudflare
npm install
npm run db:setup          # create the tables in the local test database
npm run export            # one-time only: copy the old data out of Supabase (read only; needs the old keys in .env.local)
npm run db:load           # load them + DAR's departments, hours and contact details
npm run add-staff         # add a staff login (the person types their own password)
npm run dev               # start the API on http://localhost:8787
```

Then, in a second terminal, `npm run site` starts a copy of the website on port **3233** that uses the
Cloudflare version (laptop: http://localhost:3233, phone on the same Wi-Fi: http://<laptop-ip>:3233).
The normal dev site (port 3231) uses the same API: `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8787`,
so start `npm run dev` here first. Without the API running, the site falls back to the built-in catalogue.

Checks: `npm test` (quick, no simulator) and `npm run test:api` (18 end-to-end checks; needs `npm run dev`
and a test login from `npm run add-staff -- --dev-test`, saved in `dev-test-login.txt`, laptop only).

## What changed for staff

Nothing in the admin panel looks different. Two small behaviour changes:
- New orders and messages are checked every 15 seconds instead of arriving instantly.
- Staff logins are added with `npm run add-staff`, in this folder.

## The website on Cloudflare too (2026-12-05)

The website itself is hosted on Cloudflare Workers through OpenNext (`wrangler.jsonc` and
`open-next.config.ts` in the main folder). Laptop test of the hosted version, nothing goes online:

```powershell
npm run cf:build                       # in the main folder; uses NEXT_PUBLIC_API_URL from .env.local
npx wrangler dev --port 3240           # http://localhost:3240 (start the API first: npm run dev in cloudflare/)
```

Size: about 1.7 MB compressed, under the free plan's 3 MB Worker limit.

## Going live (only after the owner approves)

All of it runs in the Olon Cloudflare account. The person with the account runs `npx wrangler login`
themselves (it opens Cloudflare in the browser; no password is ever typed into a terminal or a file).

1. `npx wrangler d1 create dar-shop` and `npx wrangler r2 bucket create dar-shop-media` (in cloudflare/);
   put the database id it prints in `cloudflare/wrangler.jsonc`.
2. `npx wrangler d1 migrations apply dar-shop --remote`, then load the data:
   `npx wrangler d1 execute dar-shop --remote --file seed/from-supabase.sql` and
   `npx wrangler d1 execute dar-shop --remote --file db/dar-structure.sql`.
   (Optional: refresh seed/from-supabase.sql first with `npm run export`, a last read-only copy of the old Supabase data.)
3. `npm run add-staff -- --remote` for each staff member (each person types their own password).
4. Add the live website address to `ALLOWED_ORIGINS`, then `npx wrangler deploy` (the API). It prints the
   API's address, e.g. https://dar-shop-api.<account>.workers.dev.
5. In the main folder, set `NEXT_PUBLIC_API_URL` to that address (in `.env.production`), then
   `npm run cf:deploy` (the website). Connect the shop's domain in Cloudflare → Workers → dar-shop-website → Domains.

## Not moved yet

- The WhatsApp alert to the shop on a new order and the Whish payment call still need their Cloudflare
  version. The old Supabase versions were removed from the repo on 2026-12-05; they can be read in
  commit a8147a9 (`supabase/functions/notify-new-order`, `supabase/functions/whish-create-payment`).
