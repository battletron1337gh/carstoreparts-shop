import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars');
  process.exit(1);
}

const supabase = createClient(url, key);

const categories = [
  { slug: 'remmen', name: 'Remmen', description: 'Remblokken, remschijven, remtrommels en meer.', sort_order: 1 },
  { slug: 'filters', name: 'Filters', description: 'Oliefilters, luchtfilters, interieurfilters.', sort_order: 2 },
  { slug: 'banden', name: 'Banden', description: 'Zomer-, winter- en all-season banden.', sort_order: 3 },
  { slug: 'verlichting', name: 'Verlichting', description: 'Lampen, koplampen, achterlichten.', sort_order: 4 },
  { slug: 'ruitenwissers', name: 'Ruitenwissers', description: 'Ruitenwissers voor alle merken.', sort_order: 5 },
  { slug: 'accus', name: "Accu's", description: 'Startaccu’s voor personenauto’s.', sort_order: 6 },
  { slug: 'olie', name: 'Olie & vloeistoffen', description: 'Motorolie, koelvloeistof, ruitensproeiervloeistof.', sort_order: 7 },
  { slug: 'airco', name: 'Airco', description: 'Airco-onderdelen en vloeistoffen.', sort_order: 8 },
];

function categoryId(slug) {
  return categories.find((c) => c.slug === slug)?.id;
}

async function seed() {
  console.log('Seeding categories...');
  const { data: insertedCategories, error: catError } = await supabase
    .from('categories')
    .upsert(categories, { onConflict: 'slug' })
    .select();

  if (catError) {
    console.error('Error seeding categories:', catError);
    process.exit(1);
  }

  insertedCategories.forEach((c) => {
    categories.find((cat) => cat.slug === c.slug).id = c.id;
  });

  const products = [
    {
      sku: 'BOSCH-RB-VW-001', title: 'Bosch Remblokken voor VW Golf VII / Audi A3', brand: 'Bosch', supplier: 'Bosch Automotive',
      category_id: categoryId('remmen'), price_sell: 34.99, price_buy: 21.50, vat_rate: 21, stock_quantity: 24,
      description: 'Hoogwaardige remblokken voor vooras. Geschikt voor diverse VW Group modellen.',
      oem_numbers: ['5Q0698151F', '5Q0698151C'], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', type: 'VII', year_from: 2012, year_to: 2020 },
        { brand: 'Audi', model: 'A3', type: '8V', year_from: 2012, year_to: 2020 },
        { brand: 'Seat', model: 'Leon', type: '5F', year_from: 2012, year_to: 2020 },
      ]
    },
    {
      sku: 'MANN-W71280', title: 'MANN-FILTER Oliefilter W 712/80', brand: 'MANN-FILTER', supplier: 'MANN-FILTER',
      category_id: categoryId('filters'), price_sell: 14.99, price_buy: 8.50, vat_rate: 21, stock_quantity: 45,
      description: 'Originele kwaliteit oliefilter voor diverse VAG modellen.',
      oem_numbers: ['06A115561B'], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', type: 'IV / V / VI / VII', year_from: 1997, year_to: 2020 },
        { brand: 'Audi', model: 'A3', year_from: 1996, year_to: 2020 },
        { brand: 'Seat', model: 'Leon', year_from: 1999, year_to: 2020 },
      ]
    },
    {
      sku: 'MAHLE-OC1254', title: 'Mahle Oliefilter OC 1254', brand: 'Mahle', supplier: 'Mahle',
      category_id: categoryId('filters'), price_sell: 13.99, price_buy: 7.80, vat_rate: 21, stock_quantity: 38,
      description: 'Oliefilter voor Mazda en andere modellen met Skyactiv motor.',
      oem_numbers: ['PE01-14-302'], compatibilities: [
        { brand: 'Mazda', model: '3', year_from: 2013, year_to: 2024 },
        { brand: 'Mazda', model: 'CX-30', year_from: 2019, year_to: 2024 },
        { brand: 'Mazda', model: 'CX-5', year_from: 2017, year_to: 2024 },
      ]
    },
    {
      sku: 'ATE-RB-BMW-001', title: 'ATE Remblokken voor BMW 3-serie G20', brand: 'ATE', supplier: 'ATE',
      category_id: categoryId('remmen'), price_sell: 49.99, price_buy: 31.00, vat_rate: 21, stock_quantity: 18,
      description: 'Premium remblokken voor BMW 3-serie G20/G21 vooras.',
      oem_numbers: ['34106859182'], compatibilities: [
        { brand: 'BMW', model: '3-serie', type: 'G20 / G21', year_from: 2018, year_to: 2024 },
      ]
    },
    {
      sku: 'TRW-RB-TOY-001', title: 'TRW Remblokken voor Toyota RAV4 / C-HR', brand: 'TRW', supplier: 'TRW',
      category_id: categoryId('remmen'), price_sell: 44.99, price_buy: 28.00, vat_rate: 21, stock_quantity: 22,
      description: 'Remblokken voorzijde voor diverse Toyota en Lexus modellen.',
      oem_numbers: ['04465-42160'], compatibilities: [
        { brand: 'Toyota', model: 'RAV4', year_from: 2015, year_to: 2024 },
        { brand: 'Toyota', model: 'C-HR', year_from: 2016, year_to: 2024 },
        { brand: 'Lexus', model: 'NX', year_from: 2014, year_to: 2024 },
      ]
    },
    {
      sku: 'BOSCH-BP-001', title: 'Bosch Bougie Platinum', brand: 'Bosch', supplier: 'Bosch Automotive',
      category_id: categoryId('olie'), price_sell: 12.99, price_buy: 6.50, vat_rate: 21, stock_quantity: 60,
      description: 'Platinum bougie voor benzinemotoren van VAG modellen.',
      oem_numbers: ['04E905612B'], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', year_from: 2012, year_to: 2024 },
        { brand: 'Audi', model: 'A3', year_from: 2012, year_to: 2024 },
      ]
    },
    {
      sku: 'NGK-ILZKBR7B8DG', title: 'NGK Bougie Iridium ILZKBR7B8DG', brand: 'NGK', supplier: 'NGK',
      category_id: categoryId('olie'), price_sell: 18.99, price_buy: 10.50, vat_rate: 21, stock_quantity: 35,
      description: 'Iridium bougie voor BMW en Mini modellen.',
      oem_numbers: ['12120037582'], compatibilities: [
        { brand: 'BMW', model: '3-serie', year_from: 2011, year_to: 2024 },
        { brand: 'Mini', model: 'Cooper', year_from: 2013, year_to: 2024 },
      ]
    },
    {
      sku: 'BOSCH-RW-VW-001', title: 'Bosch Ruitenwisser voor VW Golf VII', brand: 'Bosch', supplier: 'Bosch Automotive',
      category_id: categoryId('ruitenwissers'), price_sell: 24.99, price_buy: 13.00, vat_rate: 21, stock_quantity: 40,
      description: 'Aerotwin ruitenwisser links voor VW Golf VII.',
      oem_numbers: ['5G1955425A'], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', type: 'VII', year_from: 2012, year_to: 2020 },
      ]
    },
    {
      sku: 'VARTA-D52', title: 'Varta Start-Stop Accu D52 60Ah', brand: 'Varta', supplier: 'Varta',
      category_id: categoryId('accus'), price_sell: 129.99, price_buy: 85.00, vat_rate: 21, stock_quantity: 12,
      description: 'Start-Stop AGM accu 60Ah voor diverse Europese auto\'s.',
      oem_numbers: [], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', year_from: 2012, year_to: 2024 },
        { brand: 'Audi', model: 'A3', year_from: 2012, year_to: 2024 },
        { brand: 'BMW', model: '1-serie', year_from: 2011, year_to: 2024 },
      ]
    },
    {
      sku: 'CASTROL-5W30', title: 'Castrol EDGE 5W-30 LL 5L', brand: 'Castrol', supplier: 'Castrol',
      category_id: categoryId('olie'), price_sell: 44.99, price_buy: 28.00, vat_rate: 21, stock_quantity: 30,
      description: 'Volledig synthetische motorolie 5W-30, 5 liter.',
      oem_numbers: [], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', year_from: 2000, year_to: 2024 },
        { brand: 'Audi', model: 'A4', year_from: 2000, year_to: 2024 },
        { brand: 'BMW', model: '3-serie', year_from: 2000, year_to: 2024 },
      ]
    },
    {
      sku: 'BOSCH-LAMP-H7', title: 'Bosch H7 Autolamp Plus 90', brand: 'Bosch', supplier: 'Bosch Automotive',
      category_id: categoryId('verlichting'), price_sell: 19.99, price_buy: 10.00, vat_rate: 21, stock_quantity: 50,
      description: 'H7 halogeen lamp set met 90% meer licht.',
      oem_numbers: [], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', year_from: 2003, year_to: 2024 },
        { brand: 'BMW', model: '3-serie', year_from: 2005, year_to: 2024 },
      ]
    },
    {
      sku: 'VALEO-AIRCO-001', title: 'Valeo Airco-compressor voor VW Golf', brand: 'Valeo', supplier: 'Valeo',
      category_id: categoryId('airco'), price_sell: 289.99, price_buy: 190.00, vat_rate: 21, stock_quantity: 5,
      description: 'Vervangende airco-compressor voor VW Golf VI/VII.',
      oem_numbers: ['5N0820803'], compatibilities: [
        { brand: 'Volkswagen', model: 'Golf', type: 'VI / VII', year_from: 2008, year_to: 2020 },
      ]
    },
  ];

  console.log('Seeding products...');
  for (const p of products) {
    const { oem_numbers, compatibilities, ...productData } = p;
    const { data: inserted, error: prodError } = await supabase
      .from('products')
      .upsert(productData, { onConflict: 'sku' })
      .select()
      .single();

    if (prodError) {
      console.error(`Error seeding product ${p.sku}:`, prodError);
      continue;
    }

    if (oem_numbers.length > 0) {
      const { error: oemError } = await supabase
        .from('product_oem_numbers')
        .upsert(oem_numbers.map((num) => ({ product_id: inserted.id, oem_number: num })), { onConflict: 'product_id, oem_number' });
      if (oemError) console.error(`Error seeding OEM for ${p.sku}:`, oemError);
    }

    if (compatibilities.length > 0) {
      const { error: compatError } = await supabase
        .from('product_compatibilities')
        .upsert(compatibilities.map((c) => ({ product_id: inserted.id, ...c })));
      if (compatError) console.error(`Error seeding compatibilities for ${p.sku}:`, compatError);
    }
  }

  console.log('Done!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
