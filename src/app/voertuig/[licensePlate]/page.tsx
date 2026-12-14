import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/header';
import { ProductCard } from '@/components/product-card';
import { getCategories, getProducts } from '@/lib/data/products';
import { createClient } from '@/lib/supabase/server';
import { normalizeKenteken } from '@/lib/rdw';
import { resolveVehicle, getCatalogArticles, PlanPartsArticle } from '@/lib/plan-parts';
import { ProductWithDetails } from '@/types/database';
import { Car, AlertTriangle, CheckCircle2, HelpCircle, ChevronRight, Wrench } from 'lucide-react';

interface Props {
  params: Promise<{ licensePlate: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function getVehicleFromParams(
  licensePlate: string,
  searchParams: { [key: string]: string | string[] | undefined }
) {
  const normalized = normalizeKenteken(licensePlate);

  // Prefer explicit query params for SSR
  const brand = typeof searchParams.brand === 'string' ? searchParams.brand : '';
  const model = typeof searchParams.model === 'string' ? searchParams.model : '';
  const year = typeof searchParams.year === 'string' ? parseInt(searchParams.year, 10) || 0 : 0;
  const fuelType = typeof searchParams.fuel === 'string' ? searchParams.fuel : '';
  const ktypeFromQuery = typeof searchParams.ktype === 'string' ? searchParams.ktype : '';

  if (brand && model && year) {
    return { licensePlate: normalized, brand, model, year, fuelType, ktype: ktypeFromQuery };
  }

  // Fallback: fetch from cache or API
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/vehicle/lookup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licensePlate: normalized }),
      next: { revalidate: 60 },
    });
    const data = await res.json();
    if (data.success) {
      return {
        licensePlate: normalized,
        brand: data.vehicle.brand,
        model: data.vehicle.model,
        year: data.vehicle.year,
        fuelType: data.vehicle.fuelType,
        ktype: data.ktype || '',
      };
    }
  } catch (err) {
    console.error('Vehicle fetch fallback failed:', err);
  }

  return null;
}

export default async function VehiclePartsPage({ params, searchParams }: Props) {
  const { licensePlate } = await params;
  const query = await searchParams;
  const vehicle = await getVehicleFromParams(licensePlate, query);

  if (!vehicle) {
    notFound();
  }

  const supabase = createClient();
  const categories = await getCategories();

  // Resolve K-Type via plan.parts if not provided
  let ktype = vehicle.ktype;
  if (!ktype) {
    try {
      const resolved = await resolveVehicle(
        vehicle.brand,
        vehicle.model,
        vehicle.year,
        undefined,
        undefined,
        vehicle.fuelType
      );
      ktype = resolved.ktype || '';
    } catch (err) {
      console.error('plan.parts resolve error:', err);
    }
  }

  // Fetch aftermarket articles from plan.parts if K-Type is known
  let aftermarketArticles: PlanPartsArticle[] = [];
  if (ktype) {
    try {
      aftermarketArticles = await getCatalogArticles({ ktype, limit: 50 });
    } catch (err) {
      console.error('plan.parts catalog articles error:', err);
    }
  }

  // Find matching products by compatibility
  let dbQuery = supabase
    .from('product_compatibilities')
    .select(
      `
      *,
      product:product_id (
        *,
        category:category_id (*),
        oem_numbers:product_oem_numbers (*),
        article_numbers:product_article_numbers (*)
      )
    `
    )
    .ilike('brand', vehicle.brand)
    .ilike('model', vehicle.model);

  if (vehicle.year) {
    dbQuery = dbQuery
      .or(`year_from.is.null, year_from.lte.${vehicle.year}`)
      .or(`year_to.is.null, year_to.gte.${vehicle.year}`);
  }

  if (vehicle.fuelType) {
    dbQuery = dbQuery.or(`fuel_type.is.null, fuel_type.ilike.%${vehicle.fuelType}%`);
  }

  const { data: compatibilities, error } = await dbQuery;

  if (error) {
    console.error('Vehicle parts search error:', error);
  }

  const productMap = new Map();
  (compatibilities || []).forEach((compat: any) => {
    if (!compat.product || !compat.product.is_active) return;
    if (productMap.has(compat.product.id)) return;

    let confidence: 'certain' | 'likely' | 'uncertain' = 'likely';
    if (
      compat.type &&
      (compat.year_from || compat.year_to) &&
      (compat.fuel_type || compat.engine_code)
    ) {
      confidence = 'certain';
    } else if (!compat.type && !compat.year_from && !compat.year_to) {
      confidence = 'uncertain';
    }

    productMap.set(compat.product.id, {
      ...compat.product,
      compatibility: {
        type: compat.type,
        yearFrom: compat.year_from,
        yearTo: compat.year_to,
        fuelType: compat.fuel_type,
        engineCode: compat.engine_code,
        notes: compat.notes,
        confidence,
      },
    });
  });

  const products = Array.from(productMap.values()) as Array<
    ProductWithDetails & {
      compatibility: {
        type: string | null;
        yearFrom: number | null;
        yearTo: number | null;
        fuelType: string | null;
        engineCode: string | null;
        notes: string | null;
        confidence: 'certain' | 'likely' | 'uncertain';
      };
    }
  >;

  // Group by category
  type ProductWithCompat = typeof products[number];
  interface CategoryGroup {
    name: string;
    slug: string;
    products: ProductWithCompat[];
  }
  const productsByCategory = new Map<string, CategoryGroup>();
  products.forEach((product) => {
    const catId = product.category?.id || 'overig';
    const catName = product.category?.name || 'Overig';
    const catSlug = product.category?.slug || '';
    if (!productsByCategory.has(catId)) {
      productsByCategory.set(catId, { name: catName, slug: catSlug, products: [] });
    }
    productsByCategory.get(catId)!.products.push(product);
  });

  const confidenceConfig = {
    certain: {
      icon: CheckCircle2,
      label: 'Gegarandeerd passend',
      desc: 'Gecontroleerd op merk, model, type en bouwjaar.',
      color: 'text-green-400 bg-green-500/10 border-green-500/20',
    },
    likely: {
      icon: HelpCircle,
      label: 'Waarschijnlijk passend',
      desc: 'Controleer type en motorcode voordat je bestelt.',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    uncertain: {
      icon: AlertTriangle,
      label: 'Controleer zelf',
      desc: 'Algemene match op merk/model. Vergelijk OEM-nummers.',
      color: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-16">
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-zinc-300">Kenteken {vehicle.licensePlate}</span>
        </nav>

        {/* Vehicle header */}
        <section className="mb-8 p-6 md:p-8 rounded-3xl border border-[#c8102e]/20 bg-gradient-to-br from-[#c8102e]/10 to-black/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#c8102e]/20 flex items-center justify-center flex-shrink-0">
                <Car className="w-7 h-7 text-[#c8102e]" />
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Geselecteerd voertuig</p>
                <h1 className="text-2xl md:text-4xl font-bold">
                  {vehicle.brand} {vehicle.model}
                </h1>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-zinc-400">
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">Bouwjaar {vehicle.year}</span>
                  {vehicle.fuelType && (
                    <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 capitalize">
                      {vehicle.fuelType}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 font-mono">
                    {vehicle.licensePlate}
                  </span>
                  {ktype && (
                    <span className="px-3 py-1 rounded-full bg-[#c8102e]/10 border border-[#c8102e]/30 text-[#c8102e] font-mono">
                      K-Type: {ktype}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium"
            >
              <Wrench className="w-4 h-4" /> Ander kenteken
            </Link>
          </div>
        </section>

        {/* Results */}
        {products.length === 0 && aftermarketArticles.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-12 text-center bg-white/[0.02]">
            <Wrench className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Geen onderdelen gevonden</h2>
            <p className="text-zinc-400 max-w-md mx-auto">
              We hebben nog geen producten gekoppeld aan dit voertuig. Probeer het later opnieuw of gebruik de categorieën.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {categories.slice(0, 4).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categorie/${cat.slug}`}
                  className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-[#c8102e]/10 hover:border-[#c8102e]/30 transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <p className="text-zinc-400">
                {products.length} eigen onderdeel{products.length === 1 ? '' : 'en'} gevonden
                {aftermarketArticles.length > 0 && ` · ${aftermarketArticles.length} aftermarket onderdelen`}
              </p>
            </div>

            {Array.from(productsByCategory.entries()).map(([catId, group]) => (
              <section key={catId}>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-xl font-bold">{group.name}</h2>
                  <span className="text-sm text-zinc-500">{group.products.length} producten</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {group.products.map((product) => {
                    const confidence = product.compatibility.confidence;
                    const cfg = confidenceConfig[confidence];
                    const Icon = cfg.icon;
                    return (
                      <div key={product.id} className="relative group">
                        <ProductCard product={product} />
                        <div
                          className={`mt-2 mx-2 px-3 py-2 rounded-lg border text-xs flex items-start gap-2 ${cfg.color}`}
                        >
                          <Icon className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium">{cfg.label}</p>
                            <p className="opacity-80">{cfg.desc}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            {/* Aftermarket results from plan.parts */}
            {aftermarketArticles.length > 0 && (
              <section className="pt-6 border-t border-white/10">
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-xl font-bold">Aftermarket alternatieven</h2>
                  <span className="text-sm text-zinc-500">{aftermarketArticles.length} producten via plan.parts</span>
                  <span className="text-xs px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Controleer zelf of het past
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {aftermarketArticles.map((article) => (
                    <div
                      key={article.art_id}
                      className="relative group rounded-2xl border border-white/10 bg-white/[0.02] p-4 hover:border-[#c8102e]/30 transition-colors"
                    >
                      <div className="aspect-square rounded-xl bg-zinc-900/50 mb-4 flex items-center justify-center overflow-hidden">
                        {article.images && article.images.length > 0 ? (
                          <img
                            src={article.images[0]}
                            alt={article.name}
                            className="w-full h-full object-contain p-4"
                          />
                        ) : (
                          <Wrench className="w-12 h-12 text-zinc-700" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">{article.brand}</p>
                      <h3 className="font-semibold text-white mb-1 line-clamp-2">{article.name}</h3>
                      <p className="text-sm text-zinc-400 font-mono mb-3">{article.number}</p>
                      {article.oem_numbers && article.oem_numbers.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs text-zinc-500 mb-1">OEM-nummers:</p>
                          <p className="text-xs text-zinc-400 font-mono line-clamp-1">
                            {article.oem_numbers.slice(0, 3).join(', ')}
                          </p>
                        </div>
                      )}
                      <button
                        disabled
                        className="w-full py-2 rounded-lg bg-white/5 border border-white/10 text-zinc-500 text-sm cursor-not-allowed"
                      >
                        Alleen ter referentie
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
      <footer className="border-t border-white/10 py-8 bg-black">
        <div className="container mx-auto px-4 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} CarStore Parts
        </div>
      </footer>
    </div>
  );
}
