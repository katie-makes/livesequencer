# Enhance Beat Maker Functionality

This is a code bundle for Enhance Beat Maker Functionality. The original project is available at https://www.figma.com/design/wCy5ZV8zEGDN28D2KtKurC/Enhance-Beat-Maker-Functionality.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

## Save Beats with Supabase

Four steps to connect Save Beats to your Supabase backend:

### 1. Create a new Supabase project

Go to [supabase.com](https://supabase.com) → **New Project** → name it, set a password, create.

### 2. Create the beats table

In your project: **SQL Editor** → **New query** → paste contents of `supabase/migrations/20250303000000_create_beats_table.sql` → **Run**.

### 3. Add credentials to `.env`

Copy `.env.example` to `.env`. In Supabase: **Project Settings** → **API** → copy **Project URL** and **anon public** key (not service_role). Paste into `.env`.

### 4. Turn off email confirmation

**Authentication** → **Providers** → **Email** → turn off **Confirm email** → **Save**.

Then restart the dev server (`npm run dev`) and try Sign Up → Save Beat → Open Beat.

## Deployment

When deploying to Vercel, Netlify, or another platform:

1. **Set environment variables** in your hosting dashboard:
   - `VITE_SUPABASE_URL` – your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` – your Supabase anon public key (not service_role)
   - `VITE_APP_URL` – your production URL (e.g. `https://your-app.com`) for SEO and CORS

2. **Never commit** `.env` or `.env.local` – they are gitignored. Use the platform’s env var UI instead.
  # BeatSequencer-Live-17
