import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !anonKey) {
  throw new Error(
    'Missing Supabase credentials. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env. ' +
    'See .env.example and README for setup instructions.'
  );
}

// Guard: never use service_role key in browser (Supabase blocks it)
if (typeof window !== 'undefined') {
  try {
    const payload = JSON.parse(atob(anonKey.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/') ?? ''));
    if (payload.role === 'service_role') {
      throw new Error(
        'Use the "anon public" key, not "service_role". Supabase Dashboard → Project Settings → API.'
      );
    }
  } catch (e) {
    if (e instanceof Error && e.message.includes('anon public')) throw e;
  }
}

export { supabaseUrl };
export const supabase = createClient(supabaseUrl, anonKey);
