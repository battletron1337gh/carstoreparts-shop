'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { useCart } from '@/lib/cart-context';
import { Package, Trash2 } from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getSubtotal, getVatAmount, getTotal } = useCart();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Winkelwagen</h1>

        {items.length === 0 ? (
          <div className="border rounded-lg p-12 text-center text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">Je winkelwagen is nog leeg.</p>
            <Link href="/" className="text-blue-600 hover:underline mt-4 inline-block">
              Ga naar de homepage
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const priceIncl = item.unit_price_excl * (1 + item.vat_rate / 100);
                const lineTotal = priceIncl * item.quantity;
                return (
                  <div key={item.product_id} className="flex gap-4 border rounded-lg p-4">
                    <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                      <Package className="w-8 h-8 text-gray-300" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="text-sm text-gray-500">{item.sku}</p>
                      <p className="text-sm font-medium mt-1">€ {priceIncl.toFixed(2)} per stuk</p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center border rounded">
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                            className="px-2 py-1 hover:bg-gray-100"
                          >
                            −
                          </button>
                          <span className="px-3 py-1 min-w-[2.5rem] text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                            className="px-2 py-1 hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.product_id)}
                          className="text-red-600 hover:text-red-700 flex items-center gap-1 text-sm"
                        >
                          <Trash2 className="w-4 h-4" /> Verwijder
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">€ {lineTotal.toFixed(2)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border rounded-lg p-6 bg-gray-50 h-fit">
              <h2 className="text-xl font-semibold mb-4">Besteloverzicht</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotaal</span>
                  <span>€ {getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>BTW</span>
                  <span>€ {getVatAmount().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Verzendkosten</span>
                  <span>Tijdens checkout</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-4 border-t">
                  <span>Totaal</span>
                  <span>€ {getTotal().toFixed(2)}</span>
                </div>
              </div>
              <Link href="/checkout">
                <Button className="w-full mt-6" size="lg">
                  Ga verder naar checkout
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full mt-3">
                  Verder winkelen
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
      <footer className="border-t py-8 bg-gray-50">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          © {new Date().getFullYear()} CarStore Parts
        </div>
      </footer>
    </div>
  );
}
