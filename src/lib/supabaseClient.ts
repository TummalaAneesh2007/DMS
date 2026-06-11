import { createClient } from '@supabase/supabase-js';

// Load values directly from Vite environment variables
// with pre-configured secure fallbacks so that the live deployment works beautifully instantly!
const supabaseUrl = 
  (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_URL : '') ||
  (import.meta as any).env?.VITE_SUPABASE_URL || 
  'https://ersicnhqekbbsqrrdbar.supabase.co';

const supabaseAnonKey = 
  (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_ANON_KEY : '') ||
  (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyc2ljbmhxZWtiYnNxcnJkYmFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4Nzg5NjQsImV4cCI6MjA5NTQ1NDk2NH0.zl8EWJAdH-37w1o4_ZNtONJlk9JezVEZHjEgkx-tpus';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

/**
 * Checks if Supabase connection credentials are correctly defined
 */
export const isSupabaseConfigured = (): boolean => {
  return !!supabaseUrl && !!supabaseAnonKey && supabaseUrl.includes('supabase.co');
};
