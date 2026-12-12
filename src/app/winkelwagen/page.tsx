'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { useCart } from '@/lib/cart-context';
import { Package, Trash2, ShoppingBag } from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getSubtotal, getVatAmount, getTotal } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-16">
        <h1 className="text-4xl font-bold mb-8">Winkelwagen</h1>

        {items.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-16 text-center text-zinc-500 bg-white/[0.02]">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-xl mb-4">Je winkelwagen is nog leeg.</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#c8102e] text-black rounded-xl font-semibold hover:bg-[#a00d24] transition-colors"
            >
              Ga naar de shop
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const priceIncl = item.unit_price_excl * (1 + item.vat_rate / 100);
                const lineTotal = priceIncl * item.quantity;
                return (
                  <div
                    key={item.product_id}
                    className="flex gap-4 border border-white/10 rounded-2xl p-4 bg-white/[0.02] hover:border-white/20 transition-colors"
                  >
                    <div className="w-24 h-24 bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Package className="w-10 h-10 text-zinc-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">{item.title}</h3>
                      <p className="text-sm text-zinc-500 font-mono">{item.sku}</p>
                      <p className="text-sm font-medium text-[#c8102e] mt-1">
                        € {priceIncl.toFixed(2)} per stuk
                      </p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center border border-white/20 rounded-lg bg-white/5">
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                            className="px-3 py-1.5 hover:bg-white/10 text-white transition-colors"
                          >
                            −
                          </button>
                          <span className="px-3 py-1.5 min-w-[2.5rem] text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                            className="px-3 py-1.5 hover:bg-white/10 text-white transition-colors"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.product_id)}
                          className="text-red-400 hover:text-red-300 flex items-center gap-1 text-sm transition-colors"
                        >
                          <Trash2 className="w-4 h-4" /> Verwijder
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">€ {lineTotal.toFixed(2)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02] h-fit">
              <h2 className="text-xl font-semibold mb-6">Besteloverzicht</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotaal</span>
                  <span>€ {getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>BTW</span>
                  <span>€ {getVatAmount().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Verzendkosten</span>
                  <span>Tijdens checkout</span>
                </div>
                <div className="flex justify-between font-bold text-xl pt-4 border-t border-white/10">
                  <span>Totaal</span>
                  <span>€ {getTotal().toFixed(2)}</span>
                </div>
              </div>
              <Link href="/checkout">
                <Button className="w-full mt-6 bg-[#c8102e] hover:bg-[#a00d24] text-black font-bold py-6 rounded-xl">
                  Ga verder naar checkout
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full mt-3 border-white/20 text-white hover:bg-white/5 py-6 rounded-xl">
                  Verder winkelen
                </Button>
              </Link>
            </div>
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
