import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function sanitizeEnv(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^['"]+|['"]+$/g, '').trim();
}

const supabaseUrl = sanitizeEnv(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = sanitizeEnv(import.meta.env.VITE_SUPABASE_ANON_KEY);

function validateSupabaseConfig(url: string, anonKey: string): string | null {
  const issues: string[] = [];
  const startsWithHttps = url.startsWith('https://');

  if (!url) {
    issues.push(`VITE_SUPABASE_URL: missing (starts with https://: ${startsWithHttps})`);
  } else {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        issues.push(`VITE_SUPABASE_URL: wrong protocol (starts with https://: ${startsWithHttps})`);
      } else if (!parsed.hostname) {
        issues.push(`VITE_SUPABASE_URL: invalid format (starts with https://: ${startsWithHttps})`);
      }
    } catch {
      issues.push(`VITE_SUPABASE_URL: invalid format (starts with https://: ${startsWithHttps})`);
    }
  }

  if (!anonKey) {
    issues.push('VITE_SUPABASE_ANON_KEY: missing');
  } else if (/\s/.test(anonKey) || anonKey.length < 20) {
    issues.push('VITE_SUPABASE_ANON_KEY: invalid format');
  }

  return issues.length > 0 ? issues.join('; ') : null;
}

let client: SupabaseClient | null = null;
let configError: string | null = validateSupabaseConfig(supabaseUrl, supabaseAnonKey);

if (!configError) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch {
    client = null;
    configError = `VITE_SUPABASE_URL: invalid format (starts with https://: ${supabaseUrl.startsWith('https://')})`;
  }
}

export const supabase: SupabaseClient | null = client;
export const isSupabaseConfigured = Boolean(client);
export const supabaseConfigError: string | null = configError;
