import { createBrowserClient } from '@supabase/ssr';

function mockSupabase() {
  const empty = { data: null, error: new Error('Supabase not configured') };
  return {
    from: () => ({
      select: () => ({
        eq: () => ({ single: async () => empty, order: async () => empty, limit: async () => empty }),
        order: async () => empty,
        limit: async () => empty,
      }),
      insert: async () => empty,
      update: async () => empty,
      delete: async () => empty,
      upsert: async () => empty,
    }),
  } as unknown as ReturnType<typeof createBrowserClient>;
}

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    if (typeof window !== 'undefined') {
      console.warn('Supabase URL or anon key missing. Admin features will not work.');
    }
    return mockSupabase();
  }

  return createBrowserClient(url, key);
}
