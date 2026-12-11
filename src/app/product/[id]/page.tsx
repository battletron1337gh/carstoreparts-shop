import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Package } from 'lucide-react';
import { getProductById, getProducts } from '@/lib/data/products';
import { Header } from '@/components/header';
import { AddToCartButton } from '@/components/add-to-cart-button';

export async function generateStaticParams() {
  const products = await getProducts({ limit: 100 });
  const params = products.map((p) => ({ id: p.id }));
  return params.length > 0 ? params : [{ id: 'demo' }];
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const priceIncl = product.price_sell * (1 + product.vat_rate / 100);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="mb-6">
          <Link href={`/categorie/${product.category?.slug || '#'}`} className="text-sm text-gray-600 hover:text-black">
            ← Terug naar {product.category?.name || 'overzicht'}
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          <div className="bg-gray-100 rounded-lg aspect-square flex items-center justify-center">
            <Package className="w-24 h-24 text-gray-300" />
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">{product.brand || 'Merkloos'} · {product.sku}</p>
            <h1 className="text-3xl font-bold mb-4">{product.title}</h1>
            <p className="text-3xl font-bold text-gray-900 mb-6">
              € {priceIncl.toFixed(2)} <span className="text-base font-normal text-gray-500">incl. BTW</span>
            </p>
            <p className="text-gray-600 mb-6">{product.description || 'Geen omschrijving beschikbaar.'}</p>

            <div className="flex items-center gap-4 mb-8">
              <span className={`px-3 py-1 rounded-full text-sm ${product.stock_quantity > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {product.stock_quantity > 0 ? `${product.stock_quantity} op voorraad` : 'Niet op voorraad'}
              </span>
            </div>

            <AddToCartButton product={product} />

            {product.oem_numbers.length > 0 && (
              <div className="mt-8 pt-8 border-t">
                <h2 className="font-semibold mb-3">OEM-nummers</h2>
                <div className="flex flex-wrap gap-2">
                  {product.oem_numbers.map((oem) => (
                    <span key={oem.id} className="px-3 py-1 bg-gray-100 rounded text-sm font-mono">
                      {oem.oem_number}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.compatibilities.length > 0 && (
              <div className="mt-8 pt-8 border-t">
                <h2 className="font-semibold mb-3">Geschikt voor</h2>
                <ul className="space-y-1 text-sm text-gray-600">
                  {product.compatibilities.slice(0, 10).map((compat) => (
                    <li key={compat.id}>
                      {compat.brand} {compat.model}
                      {compat.year_from && compat.year_to && ` (${compat.year_from}-${compat.year_to})`}
                      {compat.type && ` · ${compat.type}`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>
      <footer className="border-t py-8 bg-gray-50">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          © {new Date().getFullYear()} CarStore Parts
        </div>
      </footer>
    </div>
  );
}
