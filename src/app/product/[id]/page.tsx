import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Package, ChevronRight, Check } from 'lucide-react';
import { getProductById, getProducts } from '@/lib/data/products';
import { Header } from '@/components/header';
import { AddToCartButton } from '@/components/add-to-cart-button';

export async function generateStaticParams() {
  const products = await getProducts({ limit: 100 });
  const params = products.map((p) => ({ id: p.id }));
  return params.length > 0 ? params : [{ id: '00000000-0000-0000-0000-000000000000' }];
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
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-16">
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link href={`/categorie/${product.category?.slug || '#'}`} className="hover:text-white transition-colors">
            {product.category?.name || 'Categorie'}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-zinc-300 truncate max-w-[200px]">{product.title}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-12">
          <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-3xl aspect-square flex items-center justify-center border border-white/10">
            <Package className="w-32 h-32 text-zinc-600" />
          </div>

          <div>
            <p className="text-sm text-[#f97316] font-medium uppercase tracking-wider mb-2">
              {product.brand || 'Merkloos'}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{product.title}</h1>
            <p className="text-zinc-500 font-mono text-sm mb-6">{product.sku}</p>

            <p className="text-4xl font-bold text-white mb-2">
              € {priceIncl.toFixed(2)}
              <span className="text-base font-normal text-zinc-500 ml-2">incl. BTW</span>
            </p>
            <p className="text-sm text-zinc-500 mb-6">
              Excl. BTW: € {product.price_sell.toFixed(2)} · BTW {product.vat_rate}%
            </p>

            <p className="text-zinc-300 mb-8 leading-relaxed">
              {product.description || 'Geen omschrijving beschikbaar.'}
            </p>

            <div className="flex items-center gap-4 mb-8">
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  product.stock_quantity > 0
                    ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}
              >
                {product.stock_quantity > 0 ? `${product.stock_quantity} op voorraad` : 'Niet op voorraad'}
              </span>
              <span className="flex items-center gap-1 text-sm text-zinc-400">
                <Check className="w-4 h-4 text-green-400" /> Gratis retour
              </span>
            </div>

            <AddToCartButton product={product} />

            {product.oem_numbers.length > 0 && (
              <div className="mt-10 pt-8 border-t border-white/10">
                <h2 className="font-semibold mb-4 text-lg">OEM-nummers</h2>
                <div className="flex flex-wrap gap-2">
                  {product.oem_numbers.map((oem) => (
                    <span
                      key={oem.id}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-mono text-zinc-300"
                    >
                      {oem.oem_number}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.compatibilities.length > 0 && (
              <div className="mt-8 pt-8 border-t border-white/10">
                <h2 className="font-semibold mb-4 text-lg">Geschikt voor</h2>
                <div className="grid sm:grid-cols-2 gap-2">
                  {product.compatibilities.slice(0, 10).map((compat) => (
                    <div
                      key={compat.id}
                      className="px-4 py-3 bg-white/5 rounded-lg text-sm text-zinc-300"
                    >
                      <span className="font-medium text-white">{compat.brand} {compat.model}</span>
                      {compat.year_from && compat.year_to && (
                        <span className="text-zinc-500"> ({compat.year_from}-{compat.year_to})</span>
                      )}
                      {compat.type && <span className="text-zinc-500"> · {compat.type}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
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
