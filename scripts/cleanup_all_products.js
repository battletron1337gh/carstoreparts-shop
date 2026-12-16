/**
 * Delete all products and related data.
 * Uses service role key to bypass RLS.
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function main() {
  console.log('Cleaning up all product data...');

  // Delete child records first
  const { error: compatError } = await supabase.from('product_compatibilities').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (compatError) console.error('Compatibilities delete error:', compatError.message);
  else console.log('Deleted all compatibilities');

  const { error: oemError } = await supabase.from('product_oem_numbers').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (oemError) console.error('OEM numbers delete error:', oemError.message);
  else console.log('Deleted all OEM numbers');

  const { error: articleError } = await supabase.from('product_article_numbers').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (articleError) console.error('Article numbers delete error:', articleError.message);
  else console.log('Deleted all article numbers');

  const { error: productError } = await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (productError) console.error('Products delete error:', productError.message);
  else console.log('Deleted all products');

  // Verify counts
  const tables = ['products', 'product_compatibilities', 'product_oem_numbers', 'product_article_numbers'];
  for (const t of tables) {
    const { count } = await supabase.from(t).select('*', { count: 'exact', head: true });
    console.log(`${t}: ${count}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
