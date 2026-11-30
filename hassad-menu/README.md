# Hassad counter menu

Fullscreen bilingual (Arabic-first, RTL) menu for the counter iPads, with an
owner-only admin at `/admin`. React + TypeScript + Vite + Tailwind + Motion,
Supabase for data and photos, installable PWA that keeps working offline.

```
npm install
npm run dev          # http://localhost:5173  and  /admin
npm run build        # production build in dist/
```

Without Supabase keys the app runs on the built-in seed menu and `/admin` edits
are saved on that device only (a banner says so). Add the keys to go live.

---

## Setup — what you need to do

### 1. Create the Supabase project (≈10 min)

1. Sign up at **supabase.com** → **New project**. Name it `hassad-menu`, set a
   database password (store it somewhere safe), pick the closest region offered.
2. Open **SQL Editor** → **New query**, paste all of `supabase/schema.sql`, **Run**.
3. New query again, paste all of `supabase/seed.sql`, **Run** (12 starter items).
4. **Authentication → Users → Add user → Create new user**: your email + a strong
   password, tick **Auto Confirm User**.
5. Make that account the admin — SQL Editor, replace the email, **Run**:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
   Only accounts in `admins` can change the menu, even if someone else signs up.
6. **Authentication → Sign In / Providers**: turn **off** “Allow new users to sign up”.
7. **Project Settings → API** (or **Data API**): copy the **Project URL** and the
   **anon / publishable** key. (Never use the `service_role` / secret key in this app.)

### 2. Host it (≈10 min) — Cloudflare Pages recommended, Vercel works too

The menu lives in `hassad-menu/` so it doesn't touch the marketing site.

**Cloudflare Pages:** Workers & Pages → Create → Pages → Connect to Git → pick this repo.
- Root directory: `hassad-menu`
- Build command: `npm run build`  ·  Output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (values from step 1.7)
- Optional: Custom domains → e.g. `menu.yourdomain.sa`

**Vercel:** New Project → import repo → Root Directory `hassad-menu` → same two
environment variables. `vercel.json` already handles `/admin`.

Every push to the branch you connect redeploys. Menu edits in `/admin` do **not**
need a redeploy — they reach all iPads within seconds (live updates, with a
5-minute polling fallback).

### 3. Set up each branch iPad (≈5 min each)

1. In **Safari**, open the menu URL → **Share → Add to Home Screen** → open it from the icon.
   It runs fullscreen with no browser bars and keeps the last menu + photos when wifi drops.
2. **Settings → Display & Brightness → Auto-Lock → Never**.
3. **Settings → Accessibility → Guided Access → On** (set a passcode). Open the menu,
   triple-click the top button → **Start**. This locks the iPad to the menu, so customers
   can't leave the app. Triple-click + passcode to exit.
4. Keep it on a charger. iPadOS still shows the thin status bar (clock/battery) at the top;
   Guided Access doesn't remove that.

### 4. Your brand files (optional, any time)

- **Fonts:** put licensed web files in `public/fonts/` with names containing
  `Hacen Tunisia` and `Apotek` (e.g. `HacenTunisia.woff2`, `ApotekBlack.woff2`;
  `.woff2` preferred, `.woff/.otf/.ttf` work). They're picked up automatically and
  replace Alexandria / Archivo. Check the licences allow web embedding.
- **Logo:** save the crossed-branches mark as `public/brand/logo.svg`; it replaces
  the text wordmark automatically.
- Commit + push → redeploys. Then `npm run icons` to re-render the home-screen icons if wanted.

---

## Managing the menu (`/admin`)

- **Sold out today** — the quickest toggle is on each row in the list. The drink stays
  on the menu, dimmed, and resets by itself at midnight (Riyadh time).
- **Photos** — upload from the iPad camera roll or a laptop. Transparent PNG → cut-out
  standing out of the tile. Any other photo (e.g. the red-backdrop shots) → ringed
  circle; use Zoom / Left-right / Up-down to frame the cup. Everything is resized to
  1200px and converted to WebP in the browser before upload.
- **Colours** — pick from the swatches (reds/pinks are left out so the red photos
  stand out) or any custom colour; edge, shadow and text colour are derived.
- **Coffee details** — origin, process and tasting notes, shown in the drink view.
- **Categories** tab — rename, reorder, recolour, hide, add.
- The first item of each category is shown as the large “Our pick” tile on landscape.

Testing tip: `/?idle=5` shortens the 60-second auto-reset to 5 seconds.

---

## Code map

```
src/data/index.ts        ← the ONE place data comes from (Supabase or local seed)
src/data/source.ts       ← MenuSource / MenuAdmin interfaces
src/data/supabaseSource.ts
src/data/localSource.ts
src/data/seed.ts         ← starter menu; `npm run seed:sql` regenerates supabase/seed.sql
src/data/useMenu.tsx     ← cache-first loading, offline snapshot, live updates, midnight reset
src/menu/                ← kiosk: MenuScreen, DrinkTile, DrinkView, CategoryRail …
src/menu/ItemActions.tsx ← slot for future ordering (add-to-order lives here)
src/admin/               ← /admin screens + in-browser photo processing
supabase/schema.sql      ← tables, security rules, storage bucket, realtime
```

**Foodics later:** add `src/data/foodicsSource.ts` implementing `MenuSource`, and
switch to it in `src/data/index.ts`. Items already carry a `foodicsId`. Keep
Supabase for what Foodics doesn't store (colours, photos framing, descriptions)
and merge by `foodicsId`.

**Ordering later:** replace the body of `ItemActions` with add-to-order controls
and wrap the app in a cart provider; prices are integers in halalas throughout.

**Free-tier note:** Supabase's free plan pauses projects that sit idle for a week.
The iPads poll the menu regularly, which should keep it active; if it ever pauses,
restore it from the dashboard (the iPads keep showing the cached menu meanwhile).
The Pro plan removes pausing.
