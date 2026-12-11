import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, getCategories, getProducts } from '@/lib/data/products';
import { sampleCategories } from '@/lib/data/categories';
import { Header } from '@/components/header';
import { ProductCard } from '@/components/product-card';
import { ChevronRight } from 'lucide-react';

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
          <span className="text-[#f97316]">{category.name}</span>
        </nav>

        <div className="flex flex-wrap gap-2 mb-10">
          {displayCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categorie/${cat.slug}`}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                cat.slug === slug
                  ? 'bg-[#f97316] text-black'
                  : 'bg-white/5 text-zinc-400 border border-white/10 hover:border-[#f97316]/30 hover:text-white'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">{category.name}</h1>
          <p className="text-zinc-400 text-lg">{category.description}</p>
        </div>

        {products.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-16 text-center text-zinc-500 bg-white/[0.02]">
            <p className="text-lg">Nog geen producten in deze categorie.</p>
            <p className="text-sm mt-2">Producten worden binnenkort toegevoegd.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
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
