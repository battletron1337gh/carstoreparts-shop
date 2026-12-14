const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
(async () => {
  const { data: product } = await supabase.from('products').select('id').limit(1).single();
  if (!product) return console.log('No products');
  const { error } = await supabase.from('products').update({ image_url: 'https://example.com/test.jpg' }).eq('id', product.id);
  if (error) {
    console.log('Column does not exist or update failed:', error.message);
  } else {
    console.log('Column exists, update succeeded');
    await supabase.from('products').update({ image_url: null }).eq('id', product.id);
  }
})();
