/**
 * Seed 3 oil filters with article numbers, OEM numbers, and vehicle compatibilities.
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const oilFilters = [
  {
    sku: 'MANN-HU7008Z',
    title: 'MANN-FILTER Oliefilter HU 7008 z',
    description: 'Hoge kwaliteit oliefilter voor diverse Europese merken. Geschikt voor benzine en diesel motoren.',
    brand: 'MANN-FILTER',
    supplier: 'MANN-FILTER',
    price_sell: 18.99,
    price_buy: 10.5,
    vat_rate: 21,
    stock_quantity: 35,
    category_slug: 'filters',
    image_url: 'https://placehold.co/600x400/1a1a1a/c8102e?text=MANN-FILTER+HU+7008+z',
    oem_numbers: ['11428507683', '1109Z1', '03C115561H', '650307'],
    article_numbers: [
      { supplier: 'MANN-FILTER', article_number: 'HU 7008 z', price_buy: 10.5 },
      { supplier: 'Mahle', article_number: 'OX 388D', price_buy: 11 },
      { supplier: 'Bosch', article_number: 'F 026 407 112', price_buy: 10.8 },
    ],
    compatibilities: [
      { brand: 'BMW', model: '1-serie', type: 'F20 / F21', year_from: 2011, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'BMW', model: '2-serie', type: 'F22 / F23', year_from: 2013, year_to: 2021, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'BMW', model: '3-serie', type: 'F30 / F31', year_from: 2011, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'BMW', model: '4-serie', type: 'F32 / F33', year_from: 2013, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Mini', model: 'Cooper', type: 'F55 / F56', year_from: 2013, year_to: 2024, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Peugeot', model: '208', type: null, year_from: 2012, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Citroen', model: 'C3', type: null, year_from: 2009, year_to: 2016, fuel_type: 'petrol', engine_code: null, notes: null },
    ],
  },
  {
    sku: 'BOSCH-F026407112',
    title: 'Bosch Oliefilter F 026 407 112',
    description: 'Originele kwaliteit oliefilter voor Ford, Volvo en Mazda. Betrouwbare filtratie en lange levensduur.',
    brand: 'Bosch',
    supplier: 'Bosch',
    price_sell: 14.99,
    price_buy: 8.2,
    vat_rate: 21,
    stock_quantity: 42,
    category_slug: 'filters',
    image_url: 'https://placehold.co/600x400/1a1a1a/c8102e?text=Bosch+Oliefilter',
    oem_numbers: ['1359941', '30750013', '1250507', 'LF01-14-302'],
    article_numbers: [
      { supplier: 'Bosch', article_number: 'F 026 407 112', price_buy: 8.2 },
      { supplier: 'MANN-FILTER', article_number: 'W 719/45', price_buy: 8.5 },
      { supplier: 'Mahle', article_number: 'OC 1250', price_buy: 8 },
    ],
    compatibilities: [
      { brand: 'Ford', model: 'Focus', type: 'III', year_from: 2011, year_to: 2018, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Ford', model: 'Fiesta', type: 'VI / VII', year_from: 2008, year_to: 2017, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Ford', model: 'C-Max', type: 'II', year_from: 2010, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Volvo', model: 'V40', type: null, year_from: 2012, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Volvo', model: 'V60', type: null, year_from: 2010, year_to: 2018, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Mazda', model: '3', type: 'BM / BN', year_from: 2013, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Mazda', model: 'CX-5', type: 'KE / KF', year_from: 2012, year_to: 2024, fuel_type: 'petrol', engine_code: null, notes: null },
    ],
  },
  {
    sku: 'MAHLE-OC606',
    title: 'Mahle Oliefilter OC 606',
    description: 'Premium oliefilter voor Toyota, Lexus en Daihatsu. Exacte pasvorm en optimale bescherming.',
    brand: 'Mahle',
    supplier: 'Mahle',
    price_sell: 12.99,
    price_buy: 7,
    vat_rate: 21,
    stock_quantity: 50,
    category_slug: 'filters',
    image_url: 'https://placehold.co/600x400/1a1a1a/c8102e?text=Mahle+OC+606',
    oem_numbers: ['90915-10003', '90915-YZZE1', '04152-37010', '15601-87703'],
    article_numbers: [
      { supplier: 'Mahle', article_number: 'OC 606', price_buy: 7 },
      { supplier: 'MANN-FILTER', article_number: 'W 68/3', price_buy: 7.2 },
      { supplier: 'Bosch', article_number: 'F 026 407 022', price_buy: 6.8 },
    ],
    compatibilities: [
      { brand: 'Toyota', model: 'Aygo', type: null, year_from: 2005, year_to: 2021, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Toyota', model: 'Yaris', type: 'XP9 / XP13', year_from: 2005, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Toyota', model: 'Corolla', type: 'E15 / E18', year_from: 2006, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Lexus', model: 'CT', type: '200h', year_from: 2010, year_to: 2017, fuel_type: 'hybrid', engine_code: null, notes: null },
      { brand: 'Daihatsu', model: 'Sirion', type: null, year_from: 2004, year_to: 2012, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Toyota', model: 'Auris', type: 'E15 / E18', year_from: 2006, year_to: 2018, fuel_type: 'petrol', engine_code: null, notes: null },
    ],
  },
];

async function main() {
  // Get category ID for filters
  const { data: category, error: catError } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', 'filters')
    .single();

  if (catError || !category) {
    console.error('Could not find filters category:', catError?.message);
    process.exit(1);
  }

  for (const filter of oilFilters) {
    const product = {
      sku: filter.sku,
      title: filter.title,
      description: filter.description,
      category_id: category.id,
      price_sell: filter.price_sell,
      price_buy: filter.price_buy,
      vat_rate: filter.vat_rate,
      stock_quantity: filter.stock_quantity,
      brand: filter.brand,
      supplier: filter.supplier,
      image_url: filter.image_url,
      is_active: true,
    };

    const { data: insertedProduct, error: productError } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single();

    if (productError) {
      console.error(`Error inserting ${filter.sku}:`, productError.message);
      continue;
    }

    const productId = insertedProduct.id;

    // Insert OEM numbers
    for (const oem of filter.oem_numbers) {
      const { error } = await supabase.from('product_oem_numbers').insert({
        product_id: productId,
        oem_number: oem,
      });
      if (error) console.error(`OEM error for ${filter.sku}:`, error.message);
    }

    // Insert article numbers
    for (const art of filter.article_numbers) {
      const { error } = await supabase.from('product_article_numbers').insert({
        product_id: productId,
        supplier: art.supplier,
        article_number: art.article_number,
        price_buy: art.price_buy,
      });
      if (error) console.error(`Article error for ${filter.sku}:`, error.message);
    }

    // Insert compatibilities
    for (const compat of filter.compatibilities) {
      const { error } = await supabase.from('product_compatibilities').insert({
        product_id: productId,
        ...compat,
      });
      if (error) console.error(`Compat error for ${filter.sku}:`, error.message);
    }

    console.log(`Inserted ${filter.sku} with ${filter.compatibilities.length} compatibilities`);
  }

  console.log('Oil filter seed complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
