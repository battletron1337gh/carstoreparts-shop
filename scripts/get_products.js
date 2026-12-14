const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
(async () => {
  const { data: products } = await supabase.from('products').select('id, sku, title, brand, description').order('title');
  const { data: compats } = await supabase.from('product_compatibilities').select('*');
  const { data: oems } = await supabase.from('product_oem_numbers').select('*');
  const { data: arts } = await supabase.from('product_article_numbers').select('*');
  console.log(JSON.stringify({ products, compats, oems, arts }, null, 2));
})();
