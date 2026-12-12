import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, getCategories, getProducts } from '@/lib/data/products';
import { sampleCategories } from '@/lib/data/categories';
import { Header } from '@/components/header';
import { ProductCard } from '@/components/product-card';
import { DeliveryInfo } from '@/components/delivery-info';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';

export async function generateStaticParams() {
  return sampleCategories.map((c) => ({ slug: c.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ categoryId: category.id }),
  ]);

  const displayCategories = categories.length > 0 ? categories : sampleCategories;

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

        {/* Mobile filter toggle */}
        <div className="lg:hidden mt-6 mb-4">
          <details className="group">
            <summary className="flex items-center justify-between w-full p-4 rounded-xl border border-white/10 bg-white/[0.03] text-white cursor-pointer list-none">
              <span className="flex items-center gap-2 font-medium">
                <SlidersHorizontal className="w-4 h-4" /> Filter op categorie
              </span>
              <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" />
            </summary>
            <div className="mt-2 p-4 rounded-xl border border-white/10 bg-white/[0.02] space-y-2">
              {displayCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categorie/${cat.slug}`}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    cat.slug === slug
                      ? 'bg-[#c8102e] text-white'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </details>
        </div>

        <div className="grid lg:grid-cols-4 gap-8 mt-8">
          {/* Desktop sidebar filters */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-28 border border-white/10 rounded-2xl p-5 bg-white/[0.02]">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" /> Categorieën
              </h2>
              <div className="space-y-1">
                {displayCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categorie/${cat.slug}`}
                    className={`block px-4 py-2.5 rounded-lg text-sm transition-colors ${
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
          </aside>

          <section className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-zinc-400">
                {products.length} {products.length === 1 ? 'product' : 'producten'} gevonden
              </p>
            </div>

            {products.length === 0 ? (
              <div className="border border-white/10 rounded-2xl p-12 text-center text-zinc-500 bg-white/[0.02]">
                <p className="text-lg">Nog geen producten in deze categorie.</p>
                <p className="text-sm mt-2">Producten worden binnenkort toegevoegd.</p>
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
