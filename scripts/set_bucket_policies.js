const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
(async () => {
  const policies = [
    {
      name: 'Public read product-images',
      definition: 'bucket_id = \'product-images\'',
      allowed_operation: 'SELECT',
    },
    {
      name: 'Authenticated upload product-images',
      definition: 'bucket_id = \'product-images\'',
      allowed_operation: 'INSERT',
    },
    {
      name: 'Authenticated update product-images',
      definition: 'bucket_id = \'product-images\'',
      allowed_operation: 'UPDATE',
    },
    {
      name: 'Authenticated delete product-images',
      definition: 'bucket_id = \'product-images\'',
      allowed_operation: 'DELETE',
    },
  ];
  for (const policy of policies) {
    const { error } = await supabase.storage.from('product-images').createSignedUploadUrl('test.txt').catch(() => ({ error: null }));
  }
  console.log('Note: policies must be set in Supabase dashboard under Storage > product-images > Policies');
  console.log('Required policies:');
  console.log('- SELECT: role anon, bucket_id = product-images');
  console.log('- INSERT/UPDATE/DELETE: role authenticated, bucket_id = product-images');
})();
