# DAR shop back office on Cloudflare

This folder replaces Supabase for the DAR Building Materials shop. It is also Olon's template for
every future shop client: copy the folder, give it a new database and photo bucket, done.

| Piece | Cloudflare name | What it does | Supabase equivalent |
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
npm run export            # copy products, categories, brands, settings out of Supabase (read only)
npm run db:load           # load them + DAR's departments, hours and contact details
npm run add-staff         # add a staff login (the person types their own password)
npm run dev               # start the API on http://localhost:8787
```

Then, in a second terminal, `npm run site` starts a copy of the website on port **3233** that uses the
Cloudflare version (laptop: http://localhost:3233, phone on the same Wi-Fi: http://<laptop-ip>:3233).
The normal site keeps using Supabase until `NEXT_PUBLIC_API_URL` is added to `.env.local`.

Checks: `npm test` (quick, no simulator) and `npm run test:api` (18 end-to-end checks; needs `npm run dev`
and a test login from `npm run add-staff -- --dev-test`, saved in `dev-test-login.txt`, laptop only).

## What changed for staff

Nothing in the admin panel looks different. Two small behaviour changes:
- New orders and messages are checked every 15 seconds instead of arriving instantly.
- Staff logins are added with `npm run add-staff`, not in the Supabase dashboard.

## Going live (only after the owner approves)

1. In the Olon Cloudflare account: create the D1 database `dar-shop` and the R2 bucket `dar-shop-media`;
   put the database id in `wrangler.jsonc`.
2. `npx wrangler d1 migrations apply dar-shop --remote`, then load the full Supabase copy
   (`SUPABASE_SERVICE_KEY` set in the terminal for that one run, never saved) and `db/dar-structure.sql`.
3. `npm run add-staff -- --remote` for each staff member.
4. Add the live domain to `ALLOWED_ORIGINS`, deploy the Worker, set `NEXT_PUBLIC_API_URL` on the website.
5. Photos already uploaded to Supabase Storage (if any) are copied to R2.

## Not moved yet

- `supabase/functions/notify-new-order` (WhatsApp alert to the shop on a new order) and
  `whish-create-payment` still need their Cloudflare version.
