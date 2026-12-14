const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
(async () => {
  const { data: existing } = await supabase.storage.getBucket('product-images').catch(() => ({ data: null }));
  if (existing) {
    console.log('Bucket already exists');
    return;
  }
  const { data, error } = await supabase.storage.createBucket('product-images', { public: true });
  if (error) {
    console.error('Failed:', error.message);
    process.exit(1);
  }
  console.log('Bucket created:', data?.name);
})();
