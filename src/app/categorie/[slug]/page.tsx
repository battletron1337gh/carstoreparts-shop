import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, getCategories, getProducts } from '@/lib/data/products';
import { Header } from '@/components/header';
import { ProductCard } from '@/components/product-card';
import { DeliveryInfo } from '@/components/delivery-info';
import { SearchBar } from '@/components/search-bar';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const filters = await searchParams;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts({ categoryId: category.id }),
  ]);

  // Extract filter values
  const brandFilter = filters.merk?.toLowerCase();
  const minPrice = filters.min ? parseFloat(filters.min) : undefined;
  const maxPrice = filters.max ? parseFloat(filters.max) : undefined;
  const inStock = filters.voorraad === 'ja';
  const vehicleBrand = filters.voertuig_merk?.toLowerCase();
  const vehicleModel = filters.voertuig_model?.toLowerCase();

  // Apply filters
  const products = allProducts.filter((product) => {
    const priceIncl = product.price_sell * (1 + product.vat_rate / 100);

    if (brandFilter && product.brand?.toLowerCase() !== brandFilter) return false;
    if (minPrice !== undefined && priceIncl < minPrice) return false;
    if (maxPrice !== undefined && priceIncl > maxPrice) return false;
    if (inStock && product.stock_quantity <= 0) return false;

    if (vehicleBrand || vehicleModel) {
      const matchesVehicle = product.compatibilities.some((compat) => {
        const matchesBrand = !vehicleBrand || compat.brand.toLowerCase().includes(vehicleBrand);
        const matchesModel = !vehicleModel || compat.model.toLowerCase().includes(vehicleModel);
        return matchesBrand && matchesModel;
      });
      if (!matchesVehicle) return false;
    }

    return true;
  });

  // Build filter URL helper
  function buildFilterUrl(newParams: Record<string, string | undefined>) {
    const current = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) current.set(key, value);
    });
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined) {
        current.delete(key);
      } else {
        current.set(key, value);
      }
    });
    const qs = current.toString();
    return `/categorie/${slug}/${qs ? `?${qs}` : ''}`;
  }

  // Available filter options
  const availableBrands = Array.from(new Set(allProducts.map((p) => p.brand).filter((b): b is string => Boolean(b)))).sort();
  const availableVehicleBrands = Array.from(
    new Set(allProducts.flatMap((p) => p.compatibilities.map((c) => c.brand)).filter((b): b is string => Boolean(b)))
  ).sort();

  const priceRanges = [
    { label: '0 - 25', min: '0', max: '25' },
    { label: '25 - 50', min: '25', max: '50' },
    { label: '50 - 100', min: '50', max: '100' },
    { label: '100+', min: '100', max: undefined },
  ];

  const activeFilterCount = [
    brandFilter,
    minPrice !== undefined,
    maxPrice !== undefined,
    inStock,
    vehicleBrand,
    vehicleModel,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-16">
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-[#c8102e]">{category.name}</span>
        </nav>

        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{category.name}</h1>
          <p className="text-zinc-400">{category.description}</p>
        </div>

        <DeliveryInfo variant="compact" />

        <div className="mt-6 mb-4 max-w-xl">
          <SearchBar variant="compact" />
        </div>

        {/* Mobile filter toggle */}
        <div className="lg:hidden mt-6 mb-4">
          <details className="group">
            <summary className="flex items-center justify-between w-full p-4 rounded-xl border border-white/10 bg-white/[0.03] text-white cursor-pointer list-none">
              <span className="flex items-center gap-2 font-medium">
                <SlidersHorizontal className="w-4 h-4" /> Filters
                {activeFilterCount > 0 && (
                  <span className="bg-[#c8102e] text-black text-xs font-bold px-2 py-0.5 rounded-full">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" />
            </summary>
            <div className="mt-2 p-4 rounded-xl border border-white/10 bg-white/[0.02] space-y-6">
              <FilterContent
                categories={categories}
                slug={slug}
                filters={filters}
                availableBrands={availableBrands}
                availableVehicleBrands={availableVehicleBrands}
                priceRanges={priceRanges}
                buildFilterUrl={buildFilterUrl}
              />
            </div>
          </details>
        </div>

        <div className="grid lg:grid-cols-4 gap-8 mt-8">
          {/* Desktop sidebar filters */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-28 border border-white/10 rounded-2xl p-5 bg-white/[0.02]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </h2>
                {activeFilterCount > 0 && (
                  <Link
                    href={`/categorie/${slug}/`}
                    className="text-xs text-[#c8102e] hover:underline"
                  >
                    Wis alle
                  </Link>
                )}
              </div>
              <FilterContent
                categories={categories}
                slug={slug}
                filters={filters}
                availableBrands={availableBrands}
                availableVehicleBrands={availableVehicleBrands}
                priceRanges={priceRanges}
                buildFilterUrl={buildFilterUrl}
              />
            </div>
          </aside>

          <section className="lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="text-sm text-zinc-400">
                {products.length} {products.length === 1 ? 'product' : 'producten'} gevonden
              </p>
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2">
                  {brandFilter && (
                    <FilterBadge
                      label={`Merk: ${brandFilter}`}
                      href={buildFilterUrl({ merk: undefined })}
                    />
                  )}
                  {(minPrice !== undefined || maxPrice !== undefined) && (
                    <FilterBadge
                      label={`Prijs: €${minPrice || 0} - €${maxPrice || '∞'}`}
                      href={buildFilterUrl({ min: undefined, max: undefined })}
                    />
                  )}
                  {inStock && (
                    <FilterBadge
                      label="Op voorraad"
                      href={buildFilterUrl({ voorraad: undefined })}
                    />
                  )}
                  {vehicleBrand && (
                    <FilterBadge
                      label={`Voertuig: ${vehicleBrand}`}
                      href={buildFilterUrl({ voertuig_merk: undefined })}
                    />
                  )}
                  {vehicleModel && (
                    <FilterBadge
                      label={`Model: ${vehicleModel}`}
                      href={buildFilterUrl({ voertuig_model: undefined })}
                    />
                  )}
                </div>
              )}
            </div>

            {products.length === 0 ? (
              <div className="border border-white/10 rounded-2xl p-12 text-center text-zinc-500 bg-white/[0.02]">
                <p className="text-lg">Geen producten gevonden met deze filters.</p>
                <Link
                  href={`/categorie/${slug}/`}
                  className="text-[#c8102e] hover:underline mt-2 inline-block"
                >
                  Wis filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <footer className="border-t border-white/10 py-8 bg-black">
        <div className="container mx-auto px-4 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} CarStore Parts
        </div>
      </footer>
    </div>
  );
}

function FilterContent({
  categories,
  slug,
  filters,
  availableBrands,
  availableVehicleBrands,
  priceRanges,
  buildFilterUrl,
}: {
  categories: Awaited<ReturnType<typeof getCategories>>;
  slug: string;
  filters: { [key: string]: string | undefined };
  availableBrands: string[];
  availableVehicleBrands: string[];
  priceRanges: { label: string; min: string; max: string | undefined }[];
  buildFilterUrl: (params: Record<string, string | undefined>) => string;
}) {
  const currentBrand = filters.merk;
  const currentMin = filters.min;
  const currentMax = filters.max;
  const currentInStock = filters.voorraad === 'ja';

  return (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-sm font-medium text-zinc-300 mb-3">Categorieën</h3>
        <div className="space-y-1">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categorie/${cat.slug}/`}
              className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                cat.slug === slug
                  ? 'bg-[#c8102e] text-white font-medium'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Brand filter */}
      {availableBrands.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-zinc-300 mb-3">Merk onderdeel</h3>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {availableBrands.map((brand) => (
              <Link
                key={brand}
                href={buildFilterUrl({ merk: currentBrand === brand ? undefined : brand })}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                  currentBrand === brand
                    ? 'bg-[#c8102e] text-white font-medium'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Price filter */}
      <div>
        <h3 className="text-sm font-medium text-zinc-300 mb-3">Prijs (incl. BTW)</h3>
        <div className="space-y-1">
          {priceRanges.map((range) => {
            const active = currentMin === range.min && currentMax === range.max;
            return (
              <Link
                key={range.label}
                href={buildFilterUrl({
                  min: active ? undefined : range.min,
                  max: active ? undefined : range.max,
                })}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-[#c8102e] text-white font-medium'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                € {range.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stock filter */}
      <div>
        <h3 className="text-sm font-medium text-zinc-300 mb-3">Voorraad</h3>
        <Link
          href={buildFilterUrl({ voorraad: currentInStock ? undefined : 'ja' })}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            currentInStock
              ? 'bg-[#c8102e] text-white font-medium'
              : 'text-zinc-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <span className={`w-4 h-4 rounded border flex items-center justify-center ${currentInStock ? 'bg-[#c8102e] border-[#c8102e]' : 'border-zinc-600'}`}>
            {currentInStock && <X className="w-3 h-3" />}
          </span>
          Alleen op voorraad
        </Link>
      </div>

      {/* Vehicle brand filter */}
      {availableVehicleBrands.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-zinc-300 mb-3">Voertuigmerk</h3>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {availableVehicleBrands.map((brand) => (
              <Link
                key={brand}
                href={buildFilterUrl({ voertuig_merk: filters.voertuig_merk === brand ? undefined : brand })}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                  filters.voertuig_merk === brand
                    ? 'bg-[#c8102e] text-white font-medium'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FilterBadge({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-[#c8102e]/10 text-[#c8102e] border border-[#c8102e]/20 hover:bg-[#c8102e]/20 transition-colors"
    >
      {label}
      <X className="w-3 h-3" />
    </Link>
  );
}
