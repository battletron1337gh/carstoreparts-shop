/**
 * Product data enrichment script for CarStore Parts.
 * Expands vehicle compatibilities, OEM numbers, and supplier article numbers
 * for the existing seed products. No external API calls — uses known references.
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const enrichments = [
  {
    sku: 'BOSCH-RB-VW-001',
    oem_numbers: ['5Q0698151F', '5Q0698151C', '5Q0698151D', '5Q0698151E', '5Q0698151G'],
    article_numbers: [
      { supplier: 'Bosch', article_number: '0986494120', price_buy: 18.5 },
      { supplier: 'ATE', article_number: '13.0460-2880.2', price_buy: 19.2 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'VII', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Audi', model: 'A3', type: '8V', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Seat', model: 'Leon', type: '5F', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Skoda', model: 'Octavia', type: 'III', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Volkswagen', model: 'Passat', type: 'B8', year_from: 2014, year_to: 2023, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Audi', model: 'TT', type: '8S', year_from: 2014, year_to: 2023, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Seat', model: 'Ateca', type: null, year_from: 2016, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Skoda', model: 'Superb', type: 'III', year_from: 2015, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
    ],
  },
  {
    sku: 'MANN-W71280',
    oem_numbers: ['06A115561B', '06A115561C', '06A115562', '03C115561H'],
    article_numbers: [
      { supplier: 'MANN-FILTER', article_number: 'W 712/80', price_buy: 7.2 },
      { supplier: 'Bosch', article_number: 'F 026 407 183', price_buy: 7.8 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'IV / V / VI', year_from: 1997, year_to: 2012, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Volkswagen', model: 'Polo', type: '9N / 6R', year_from: 2001, year_to: 2017, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Volkswagen', model: 'Passat', type: 'B5 / B6', year_from: 1996, year_to: 2010, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Audi', model: 'A3', type: '8L / 8P', year_from: 1996, year_to: 2012, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Seat', model: 'Ibiza', type: '6L / 6J', year_from: 2002, year_to: 2017, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Skoda', model: 'Fabia', type: 'I / II', year_from: 1999, year_to: 2014, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Seat', model: 'Leon', type: '1P', year_from: 2005, year_to: 2012, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Skoda', model: 'Octavia', type: 'I / II', year_from: 1996, year_to: 2013, fuel_type: null, engine_code: null, notes: null },
    ],
  },
  {
    sku: 'MAHLE-OC1254',
    oem_numbers: ['PE01-14-302', 'PE01-14-302A', 'PE0114302'],
    article_numbers: [
      { supplier: 'Mahle', article_number: 'OC 1254', price_buy: 6.5 },
      { supplier: 'Mann-Filter', article_number: 'W 610/6', price_buy: 6.8 },
    ],
    compatibilities: [
      { brand: 'Mazda', model: '3', type: 'BM / BN', year_from: 2013, year_to: 2019, fuel_type: null, engine_code: null, notes: 'Skyactiv' },
      { brand: 'Mazda', model: 'CX-5', type: 'KE / KF', year_from: 2012, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Skyactiv' },
      { brand: 'Mazda', model: '6', type: 'GJ / GL', year_from: 2012, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Skyactiv' },
      { brand: 'Mazda', model: 'CX-3', type: null, year_from: 2015, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Skyactiv' },
      { brand: 'Mazda', model: 'CX-30', type: null, year_from: 2019, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Skyactiv' },
      { brand: 'Mazda', model: '2', type: 'DJ / DL', year_from: 2014, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Skyactiv' },
    ],
  },
  {
    sku: 'ATE-RB-BMW-001',
    oem_numbers: ['34106859182', '34106859183', '34106859184', '34116862189'],
    article_numbers: [
      { supplier: 'ATE', article_number: '13.0460-7295.2', price_buy: 35 },
      { supplier: 'Brembo', article_number: 'P 06 091', price_buy: 38 },
    ],
    compatibilities: [
      { brand: 'BMW', model: '3-serie', type: 'G20 / G21', year_from: 2018, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'BMW', model: '4-serie', type: 'G22 / G23', year_from: 2020, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'BMW', model: 'Z4', type: 'G29', year_from: 2018, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Toyota', model: 'Supra', type: 'A90', year_from: 2019, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
    ],
  },
  {
    sku: 'TRW-RB-TOY-001',
    oem_numbers: ['04465-42160', '04465-42161', '04465-42162', '04465-0W020'],
    article_numbers: [
      { supplier: 'TRW', article_number: 'GDB3456', price_buy: 32 },
      { supplier: 'Brembo', article_number: 'P 83 091', price_buy: 34 },
    ],
    compatibilities: [
      { brand: 'Toyota', model: 'RAV4', type: 'XA40 / XA50', year_from: 2012, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Toyota', model: 'C-HR', type: null, year_from: 2016, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Toyota', model: 'Corolla', type: 'E210', year_from: 2018, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Lexus', model: 'NX', type: 'AZ10 / AZ20', year_from: 2014, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Lexus', model: 'UX', type: null, year_from: 2018, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
      { brand: 'Toyota', model: 'Prius', type: 'XW50', year_from: 2015, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Vooras' },
    ],
  },
  {
    sku: 'NGK-ILZKBR7B8DG',
    oem_numbers: ['12120037582', '12120040534', '12122163331'],
    article_numbers: [
      { supplier: 'NGK', article_number: 'ILZKBR7B8DG', price_buy: 12 },
      { supplier: 'Bosch', article_number: '0 242 236 571', price_buy: 11.5 },
    ],
    compatibilities: [
      { brand: 'BMW', model: '1-serie', type: 'F20 / F21', year_from: 2011, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'BMW', model: '2-serie', type: 'F22 / F23', year_from: 2013, year_to: 2021, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'BMW', model: '3-serie', type: 'F30 / F31', year_from: 2011, year_to: 2019, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'BMW', model: '4-serie', type: 'F32 / F33', year_from: 2013, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Mini', model: 'Cooper', type: 'F56', year_from: 2013, year_to: 2024, fuel_type: 'petrol', engine_code: null, notes: null },
      { brand: 'Mini', model: 'Cooper S', type: 'F56', year_from: 2013, year_to: 2024, fuel_type: 'petrol', engine_code: null, notes: null },
    ],
  },
  {
    sku: 'BOSCH-RW-VW-001',
    oem_numbers: ['5G1955425A', '5G1955426A', '5G1998002A'],
    article_numbers: [
      { supplier: 'Bosch', article_number: '3 397 007 863', price_buy: 10 },
      { supplier: 'Valeo', article_number: '574363', price_buy: 9.5 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'VII', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: 'Links voor' },
      { brand: 'Volkswagen', model: 'Sportsvan', type: null, year_from: 2014, year_to: 2020, fuel_type: null, engine_code: null, notes: 'Links voor' },
      { brand: 'Volkswagen', model: 'Touran', type: 'II', year_from: 2015, year_to: 2024, fuel_type: null, engine_code: null, notes: 'Links voor' },
      { brand: 'Seat', model: 'Leon', type: '5F ST', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: 'Links voor' },
    ],
  },
  {
    sku: 'VARTA-D52',
    oem_numbers: ['000915105DL', '61217586977'],
    article_numbers: [
      { supplier: 'Varta', article_number: '560901068D852', price_buy: 72 },
      { supplier: 'Bosch', article_number: '0 092 S40 020', price_buy: 75 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'VII', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: '60Ah AGM' },
      { brand: 'Audi', model: 'A1', type: '8X', year_from: 2010, year_to: 2018, fuel_type: null, engine_code: null, notes: '60Ah AGM' },
      { brand: 'Audi', model: 'A3', type: '8V', year_from: 2012, year_to: 2020, fuel_type: null, engine_code: null, notes: '60Ah AGM' },
      { brand: 'BMW', model: '1-serie', type: 'F20 / F21', year_from: 2011, year_to: 2019, fuel_type: null, engine_code: null, notes: '60Ah AGM' },
      { brand: 'Mini', model: 'Cooper', type: 'F56', year_from: 2013, year_to: 2024, fuel_type: null, engine_code: null, notes: '60Ah AGM' },
      { brand: 'Seat', model: 'Ibiza', type: '6J / 6P', year_from: 2008, year_to: 2017, fuel_type: null, engine_code: null, notes: '60Ah AGM' },
    ],
  },
  {
    sku: 'CASTROL-5W30',
    oem_numbers: ['504.00', '507.00', 'LL-04'],
    article_numbers: [
      { supplier: 'Castrol', article_number: 'EDGE 5W-30 LL 5L', price_buy: 24 },
      { supplier: 'Shell', article_number: 'Helix Ultra ECT C3 5W-30 5L', price_buy: 26 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'V / VI / VII', year_from: 2003, year_to: 2020, fuel_type: 'diesel', engine_code: null, notes: 'LongLife III' },
      { brand: 'Volkswagen', model: 'Passat', type: 'B6 / B7 / B8', year_from: 2005, year_to: 2023, fuel_type: 'diesel', engine_code: null, notes: 'LongLife III' },
      { brand: 'Audi', model: 'A4', type: 'B8 / B9', year_from: 2007, year_to: 2023, fuel_type: 'diesel', engine_code: null, notes: 'LongLife III' },
      { brand: 'BMW', model: '3-serie', type: 'F30 / G20', year_from: 2011, year_to: 2024, fuel_type: 'diesel', engine_code: null, notes: 'LL-04' },
      { brand: 'Mercedes-Benz', model: 'C-klasse', type: 'W204 / W205', year_from: 2007, year_to: 2021, fuel_type: 'diesel', engine_code: null, notes: 'MB 229.51' },
      { brand: 'Skoda', model: 'Octavia', type: 'II / III', year_from: 2004, year_to: 2020, fuel_type: 'diesel', engine_code: null, notes: 'LongLife III' },
    ],
  },
  {
    sku: 'BOSCH-LAMP-H7',
    oem_numbers: ['N0177632', '63217160779'],
    article_numbers: [
      { supplier: 'Bosch', article_number: '1 987 302 777', price_buy: 8 },
      { supplier: 'Osram', article_number: '64210NL-HCB', price_buy: 12 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'V / VI / VII', year_from: 2003, year_to: 2020, fuel_type: null, engine_code: null, notes: 'H7 dimlicht' },
      { brand: 'BMW', model: '3-serie', type: 'E90 / F30', year_from: 2004, year_to: 2019, fuel_type: null, engine_code: null, notes: 'H7 dimlicht' },
      { brand: 'Audi', model: 'A4', type: 'B8', year_from: 2007, year_to: 2015, fuel_type: null, engine_code: null, notes: 'H7 dimlicht' },
      { brand: 'Opel', model: 'Astra', type: 'J / K', year_from: 2009, year_to: 2024, fuel_type: null, engine_code: null, notes: 'H7 dimlicht' },
      { brand: 'Ford', model: 'Focus', type: 'III / IV', year_from: 2011, year_to: 2024, fuel_type: null, engine_code: null, notes: 'H7 dimlicht' },
      { brand: 'Renault', model: 'Clio', type: 'IV / V', year_from: 2012, year_to: 2024, fuel_type: null, engine_code: null, notes: 'H7 dimlicht' },
    ],
  },
  {
    sku: 'VALEO-AIRCO-001',
    oem_numbers: ['5N0820803', '5N0820803A', '5N0820803B', '1K0820803S'],
    article_numbers: [
      { supplier: 'Valeo', article_number: '813386', price_buy: 165 },
      { supplier: 'Nissens', article_number: '89042', price_buy: 170 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'VI / VII', year_from: 2008, year_to: 2020, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Volkswagen', model: 'Passat', type: 'B6 / B7', year_from: 2005, year_to: 2014, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Volkswagen', model: 'Tiguan', type: 'I', year_from: 2007, year_to: 2017, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Volkswagen', model: 'Touran', type: 'I / II', year_from: 2003, year_to: 2015, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Audi', model: 'A3', type: '8P / 8V', year_from: 2003, year_to: 2020, fuel_type: null, engine_code: null, notes: null },
      { brand: 'Seat', model: 'Leon', type: '1P / 5F', year_from: 2005, year_to: 2020, fuel_type: null, engine_code: null, notes: null },
    ],
  },
  {
    sku: 'BOSCH-BP-001',
    oem_numbers: ['04E905612B', '04E905612C', '04C905616A'],
    article_numbers: [
      { supplier: 'NGK', article_number: 'ZKBR7A-HTU', price_buy: 14 },
      { supplier: 'Bosch', article_number: '0 242 236 633', price_buy: 13.5 },
    ],
    compatibilities: [
      { brand: 'Volkswagen', model: 'Golf', type: 'VII', year_from: 2012, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: 'TSI' },
      { brand: 'Audi', model: 'A3', type: '8V', year_from: 2012, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: 'TFSI' },
      { brand: 'Seat', model: 'Leon', type: '5F', year_from: 2012, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: 'TSI' },
      { brand: 'Skoda', model: 'Octavia', type: 'III', year_from: 2012, year_to: 2020, fuel_type: 'petrol', engine_code: null, notes: 'TSI' },
      { brand: 'Volkswagen', model: 'Polo', type: '6R / AW', year_from: 2009, year_to: 2024, fuel_type: 'petrol', engine_code: null, notes: 'TSI' },
      { brand: 'Audi', model: 'TT', type: '8S', year_from: 2014, year_to: 2023, fuel_type: 'petrol', engine_code: null, notes: 'TFSI' },
    ],
  },
];

async function main() {
  const { data: products, error: productError } = await supabase
    .from('products')
    .select('id, sku, title');

  if (productError) {
    console.error('Error fetching products:', productError);
    process.exit(1);
  }

  const productMap = new Map(products.map((p) => [p.sku, p]));

  let compatCount = 0;
  let oemCount = 0;
  let artCount = 0;
  let skipped = [];

  for (const enrichment of enrichments) {
    const product = productMap.get(enrichment.sku);
    if (!product) {
      skipped.push(enrichment.sku);
      continue;
    }

    // Insert compatibilities, skipping duplicates
    for (const compat of enrichment.compatibilities) {
      const { error } = await supabase.from('product_compatibilities').insert({
        product_id: product.id,
        ...compat,
      });
      if (error) {
        if (error.code !== '23505') {
          console.error(`Compat error for ${enrichment.sku}:`, error.message);
        }
      } else {
        compatCount++;
      }
    }

    // Insert OEM numbers, skipping duplicates
    for (const oem of enrichment.oem_numbers) {
      const { error } = await supabase.from('product_oem_numbers').insert({
        product_id: product.id,
        oem_number: oem,
      });
      if (error) {
        if (error.code !== '23505') {
          console.error(`OEM error for ${enrichment.sku}:`, error.message);
        }
      } else {
        oemCount++;
      }
    }

    // Insert article numbers, skipping duplicates
    for (const art of enrichment.article_numbers) {
      const { error } = await supabase.from('product_article_numbers').insert({
        product_id: product.id,
        supplier: art.supplier,
        article_number: art.article_number,
        price_buy: art.price_buy,
      });
      if (error) {
        if (error.code !== '23505') {
          console.error(`Article error for ${enrichment.sku}:`, error.message);
        }
      } else {
        artCount++;
      }
    }
  }

  console.log(`Enrichment complete:`);
  console.log(`- Compatibilities added: ${compatCount}`);
  console.log(`- OEM numbers added: ${oemCount}`);
  console.log(`- Article numbers added: ${artCount}`);
  if (skipped.length > 0) {
    console.log(`- Skipped (not found): ${skipped.join(', ')}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
