import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, getCategories, getProducts } from '@/lib/data/products';
import { sampleCategories } from '@/lib/data/categories';
import { Header } from '@/components/header';
import { ProductCard } from '@/components/product-card';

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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categorie/${cat.slug}`}
              className={`px-4 py-2 rounded-full text-sm transition ${
                cat.slug === slug
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <h1 className="text-3xl font-bold mb-4">{category.name}</h1>
        <p className="text-gray-600 mb-8">{category.description}</p>

        {products.length === 0 ? (
          <div className="border rounded-lg p-12 text-center text-gray-500">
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
      <footer className="border-t py-8 bg-gray-50">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          © {new Date().getFullYear()} CarStore Parts — onderdeel van CarStore Cuijk
        </div>
      </footer>
    </div>
  );
}
