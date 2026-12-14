/**
 * Add placeholder product images to existing products.
 * These should be replaced with real product photos later.
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const productImages = {
  'BOSCH-RB-VW-001': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Bosch+Remblokken',
  'MANN-W71280': 'https://placehold.co/600x400/1a1a1a/c8102e?text=MANN-FILTER+Oliefilter',
  'MAHLE-OC1254': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Mahle+Oliefilter',
  'ATE-RB-BMW-001': 'https://placehold.co/600x400/1a1a1a/c8102e?text=ATE+Remblokken',
  'TRW-RB-TOY-001': 'https://placehold.co/600x400/1a1a1a/c8102e?text=TRW+Remblokken',
  'NGK-ILZKBR7B8DG': 'https://placehold.co/600x400/1a1a1a/c8102e?text=NGK+Iridium+Bougie',
  'BOSCH-RW-VW-001': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Bosch+Ruitenwisser',
  'VARTA-D52': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Varta+Start-Stop+Accu',
  'CASTROL-5W30': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Castrol+EDGE+5W-30',
  'BOSCH-LAMP-H7': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Bosch+H7+Autolamp',
  'VALEO-AIRCO-001': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Valeo+Airco-compressor',
  'BOSCH-BP-001': 'https://placehold.co/600x400/1a1a1a/c8102e?text=Bosch+Bougie+Platinum',
};

async function main() {
  const { data: products, error } = await supabase.from('products').select('id, sku');
  if (error) {
    console.error('Error fetching products:', error);
    process.exit(1);
  }

  let updated = 0;
  for (const product of products) {
    const imageUrl = productImages[product.sku];
    if (!imageUrl) continue;

    const { error: updateError } = await supabase
      .from('products')
      .update({ image_url: imageUrl })
      .eq('id', product.id);

    if (updateError) {
      console.error(`Error updating ${product.sku}:`, updateError.message);
    } else {
      console.log(`Updated ${product.sku} with image`);
      updated++;
    }
  }

  console.log(`\nUpdated ${updated} products with placeholder images.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
