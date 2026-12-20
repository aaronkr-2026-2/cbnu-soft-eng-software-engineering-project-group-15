import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const missing = [
  ['VITE_SUPABASE_URL', supabaseUrl],
  ['VITE_SUPABASE_ANON_KEY', supabaseKey]
]
  .filter(([, value]) => !value)
  .map(([name]) => name);

if (missing.length > 0) {
  throw new Error(
    `Missing ${missing.join(' and ')}. Copy doctor-appointment-react/.env.example ` +
      'to doctor-appointment-react/.env, fill in your Supabase project values, ' +
      'and restart `npm run dev`.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);
