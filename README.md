# Folio (ফোলিও)

A bilingual (**Bangla default + English**) mobile-first iPhone Progressive Web App (PWA) for personal daily expense tracking in BDT (`৳`), built with React, TypeScript, Vite, Tailwind CSS, Lucide icons, and Supabase.

## Features
- **Black & Orange iOS Liquid Glass** UI calibrated for `390px` mobile viewports with safe-area padding (`viewport-fit=cover`, `100dvh`)
- **Bilingual (`বাং | EN`)** with `Hind Siliguri` & `Inter`, plus a numeral format toggle (`123` / `১২৩`)
- **UTC+6 Safe Local Dates** (`toLocalDateKey` / `toLocalMonthKey`) so midnight–6 AM Bangladesh time never shifts to the previous UTC day
- **4 Wallets**: Cash (`ক্যাশ`), bKash (`বিকাশ`), Nagad (`নগদ`), Bank (`ব্যাংক`) with live derived balances & wallet-to-wallet transfers
- **Recurring Auto-Add Engine**: Weekly & monthly rules (`auto` silent or `confirm` ask-first) with cross-device deduplication (`dedupe_key`)
- **Insights & Month-End Report**: Category donut chart, color-coded budget progress bars, Net Saved, Income by Source, Essential vs Optional split, and UTF-8 BOM CSV export
- **Dual-Mode Storage**: Instant `localStorage` preview mode when `.env.local` is unset, and full private Supabase cloud sync with strict RLS when configured

---

## 1. Supabase Database & Auth Setup
1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** and run the full contents of [`supabase/schema.sql`](./supabase/schema.sql). It is idempotent and sets up:
   - `user_settings`, `wallets`, `budgets`, `recurring_rules`, `transactions`
   - `updated_at` triggers, indexes, and strict Row Level Security (`auth.uid() = user_id`) on every table.
3. In **Authentication → Providers → Email**:
   - Create your personal user account under **Authentication → Users → Add user** (email + password).
   - Disable **Allow new users to sign up** (recommended for a private personal ledger so public signups are blocked).

## 2. Local Environment Setup
Copy `.env.example` to `.env.local` and fill in your public Supabase URL and anon key:

```bash
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

> Never put a `service_role` key in frontend code or `.env.local`.

Run locally:

```bash
npm install
npm run dev
```

*(If `.env.local` is not yet configured, Folio automatically runs in Local Preview Mode using `localStorage`.)*

## 3. Deploy to Netlify
1. Push this repository to GitHub/GitLab (ensure `.env.local` and `design/` remain gitignored).
2. Import the repository in **Netlify**:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - (`netlify.toml` already configures SPA fallback redirects and security/manifest headers.)
3. Add environment variables in **Netlify → Site configuration → Environment variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Trigger a deploy, then go to **Supabase → Authentication → URL Configuration** and add your Netlify site URL (e.g. `https://your-folio-app.netlify.app`) to **Site URL** and **Redirect URLs**.

## 4. Install on iPhone (Safari PWA)
1. Open your deployed Netlify URL in **Safari** on iPhone.
2. Tap the **Share** button (`↑`).
3. Tap **Add to Home Screen** (`হোম স্ক্রিনে যোগ করুন`).
4. Launch **Folio** from your Home Screen in standalone full-screen mode.
