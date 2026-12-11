'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Header } from '@/components/header';
import { useCart } from '@/lib/cart-context';
import { Package } from 'lucide-react';

export default function CheckoutPage() {
  const { items, getSubtotal, getVatAmount, getTotal } = useCart();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        {items.length === 0 ? (
          <div className="border rounded-lg p-12 text-center text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">Je winkelwagen is leeg.</p>
            <Link href="/" className="text-blue-600 hover:underline mt-4 inline-block">
              Ga terug naar de shop
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Factuur- & bezorgadres</h2>
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Voornaam" />
                <Input placeholder="Achternaam" />
              </div>
              <Input placeholder="E-mail" type="email" />
              <Input placeholder="Telefoon" />
              <Input placeholder="Adres" />
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Postcode" />
                <Input placeholder="Plaats" />
              </div>

              <h2 className="text-xl font-semibold mt-8">Bedrijf (optioneel)</h2>
              <Input placeholder="Bedrijfsnaam" />
              <Input placeholder="BTW-nummer" />

              <h2 className="text-xl font-semibold mt-8">Verzending</h2>
              <div className="border rounded-lg p-4 bg-white">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="shipping" defaultChecked className="w-4 h-4" />
                  <div>
                    <p className="font-medium">Standaard verzending</p>
                    <p className="text-sm text-gray-500">Berekend na bestelling</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="border rounded-lg p-6 bg-gray-50 h-fit">
              <h2 className="text-xl font-semibold mb-4">Besteloverzicht</h2>
              <div className="space-y-2 text-sm mb-4">
                {items.map((item) => {
                  const priceIncl = item.unit_price_excl * (1 + item.vat_rate / 100);
                  return (
                    <div key={item.product_id} className="flex justify-between">
                      <span>{item.quantity}x {item.title}</span>
                      <span>€ {(priceIncl * item.quantity).toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="border-t pt-4 space-y-2">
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
                  <span>Bij betaling</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>Totaal</span>
                  <span>€ {getTotal().toFixed(2)}</span>
                </div>
              </div>
              <Button className="w-full mt-6" size="lg" disabled>
                Betalen met iDEAL
              </Button>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Betaling via Mollie komt na koppeling.
              </p>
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
