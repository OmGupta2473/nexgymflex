export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
};

if (!env.supabaseUrl || env.supabaseUrl === 'https://YOUR_PROJECT_REF.supabase.co') {
  throw new Error('VITE_SUPABASE_URL is missing or invalid in environment variables.');
}

if (!env.supabaseAnonKey || env.supabaseAnonKey === 'YOUR_ANON_KEY') {
  throw new Error('VITE_SUPABASE_ANON_KEY is missing or invalid in environment variables.');
}
