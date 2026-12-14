import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Package, ChevronRight, Check, ShieldCheck, Truck, Clock, RotateCcw } from 'lucide-react';
import { getProductById, getProducts } from '@/lib/data/products';
import { Header } from '@/components/header';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { DeliveryInfo } from '@/components/delivery-info';
import { ShippingPromise } from '@/components/shipping-promise';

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

  const badges = [
    { icon: ShieldCheck, label: '2 jaar garantie' },
    { icon: RotateCcw, label: '30 dagen retour' },
    { icon: Truck, label: 'PostNL of DHL' },
  ];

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
          <span className="text-zinc-300 truncate max-w-[180px] md:max-w-[280px]">{product.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Product image */}
          <div className="bg-gradient-to-br from-zinc-900 to-black rounded-3xl aspect-square flex items-center justify-center border border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-pattern opacity-50" />
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.title}
                className="w-full h-full object-contain p-8 relative z-10"
              />
            ) : (
              <Package className="w-24 h-24 md:w-32 md:h-32 text-zinc-700 relative z-10" />
            )}
          </div>

          {/* Product info */}
          <div className="flex flex-col">
            <div className="mb-1">
              <span className="text-xs font-semibold text-[#c8102e] uppercase tracking-wider">
                {product.brand || 'Merkloos'}
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold mb-3">{product.title}</h1>
            <p className="text-sm text-zinc-500 font-mono mb-6">{product.sku}</p>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              {badges.map((badge, i) => (
                <span key={i} className="flex items-center gap-1.5 text-xs text-zinc-400 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                  <badge.icon className="w-3.5 h-3.5 text-[#c8102e]" /> {badge.label}
                </span>
              ))}
            </div>

            <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.03] mb-6">
              <p className="text-3xl md:text-4xl font-bold text-white">
                € {priceIncl.toFixed(2)}
                <span className="text-sm font-normal text-zinc-500 ml-2">incl. BTW</span>
              </p>
              <p className="text-sm text-zinc-500 mt-1">
                Excl. BTW: € {product.price_sell.toFixed(2)} · BTW {product.vat_rate}%
              </p>
              <div className="mt-4">
                <AddToCartButton product={product} />
              </div>
            </div>

            <ShippingPromise />

            <DeliveryInfo variant="full" />
          </div>
        </div>

        {/* Details sections */}
        <div className="grid md:grid-cols-2 gap-8 mt-12">
          <section className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
            <h2 className="text-lg font-semibold mb-4">Productomschrijving</h2>
            <p className="text-zinc-300 leading-relaxed">
              {product.description || 'Geen omschrijving beschikbaar.'}
            </p>
          </section>

          {product.oem_numbers.length > 0 && (
            <section className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
              <h2 className="text-lg font-semibold mb-4">OEM-nummers</h2>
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
            </section>
          )}
        </div>

        {product.compatibilities.length > 0 && (
          <section className="border border-white/10 rounded-2xl p-6 bg-white/[0.02] mt-8">
            <h2 className="text-lg font-semibold mb-4">Geschikt voor</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {product.compatibilities.slice(0, 12).map((compat) => (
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
          </section>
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
