import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const publicKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const supabaseConfigured = Boolean(url && publicKey);
export const supabase = supabaseConfigured ? createClient(url!, publicKey!, {
  auth: {
    autoRefreshToken: true,
    detectSessionInUrl: true,
    persistSession: true,
  },
}) : null;

export const supabaseConfigurationMessage = supabaseConfigured
  ? 'Cloud Supabase dikonfigurasi.'
  : 'Supabase belum dikonfigurasi. TECHNOVERSE tetap berjalan dalam mode demo lokal.';
