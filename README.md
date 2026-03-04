# Enhance Beat Maker Functionality

This is a code bundle for Enhance Beat Maker Functionality. The original project is available at https://www.figma.com/design/wCy5ZV8zEGDN28D2KtKurC/Enhance-Beat-Maker-Functionality.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

## Save Beats with Supabase

To enable Save Beats with your Supabase backend:

### 1. Run the migration

In your [Supabase Dashboard](https://supabase.com/dashboard):

1. Select your project
2. Go to **SQL Editor**
3. Copy the contents of `supabase/migrations/20250303000000_create_beats_table.sql` and run it

### 2. Configure credentials

Copy `.env.example` to `.env` and add your Supabase values from **Project Settings > API**:

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

If `.env` is not set, the app falls back to the default project in `utils/supabase/info.tsx`.

### 3. Disable email confirmation (for local dev)

In Supabase: **Authentication > Providers > Email** → turn off **Confirm email** so new users can sign in immediately after sign-up.
  