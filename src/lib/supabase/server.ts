import { createServerClient } from '@supabase/ssr';

function mockSupabase() {
  const empty = { data: null, error: null };
  return {
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => empty, order: async () => empty, limit: async () => empty }), order: async () => empty, limit: async () => empty }),
      insert: async () => empty,
      update: async () => empty,
      delete: async () => empty,
      upsert: async () => empty,
    }),
  } as unknown as ReturnType<typeof createServerClient>;
}

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.warn('Supabase URL or anon key missing. Using mock client.');
    return mockSupabase();
  }

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {
        // Static export: no cookie writes
      },
    },
  });
}
