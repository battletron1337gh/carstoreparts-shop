'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Header } from '@/components/header';
import { useCart } from '@/lib/cart-context';
import { Package, Truck, CreditCard } from 'lucide-react';

export default function CheckoutPage() {
  const { items, getSubtotal, getVatAmount, getTotal } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-16">
        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        {items.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-16 text-center text-zinc-500 bg-white/[0.02]">
            <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-xl mb-4">Je winkelwagen is leeg.</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#f97316] text-black rounded-xl font-semibold hover:bg-[#ea580c] transition-colors"
            >
              Ga terug naar de shop
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#f97316]/10 flex items-center justify-center text-[#f97316] text-sm">1</span>
                  Factuur- & bezorgadres
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Voornaam" className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                  <Input placeholder="Achternaam" className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                </div>
                <Input placeholder="E-mail" type="email" className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <Input placeholder="Telefoon" className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <Input placeholder="Adres" className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <Input placeholder="Postcode" className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                  <Input placeholder="Plaats" className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                </div>
              </div>

              <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#f97316]/10 flex items-center justify-center text-[#f97316] text-sm">2</span>
                  Bedrijf (optioneel)
                </h2>
                <Input placeholder="Bedrijfsnaam" className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <Input placeholder="BTW-nummer" className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
              </div>

              <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#f97316]/10 flex items-center justify-center text-[#f97316] text-sm">3</span>
                  Verzending
                </h2>
                <label className="flex items-center gap-4 p-4 rounded-xl border border-white/10 bg-white/5 cursor-pointer hover:border-[#f97316]/30 transition-colors">
                  <Truck className="w-6 h-6 text-[#f97316]" />
                  <div className="flex-1">
                    <p className="font-medium">Standaard verzending</p>
                    <p className="text-sm text-zinc-500">Berekend na bestelling</p>
                  </div>
                  <input type="radio" name="shipping" defaultChecked className="w-5 h-5 accent-[#f97316]" />
                </label>
              </div>
            </div>

            <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02] h-fit lg:sticky lg:top-28">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#f97316]" />
                Besteloverzicht
              </h2>
              <div className="space-y-3 text-sm mb-6">
                {items.map((item) => {
                  const priceIncl = item.unit_price_excl * (1 + item.vat_rate / 100);
                  return (
                    <div key={item.product_id} className="flex justify-between py-2 border-b border-white/5">
                      <span className="text-zinc-400">{item.quantity}x {item.title}</span>
                      <span className="text-white">€ {(priceIncl * item.quantity).toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="space-y-3">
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
                  <span>Bij betaling</span>
                </div>
                <div className="flex justify-between font-bold text-xl pt-4 border-t border-white/10">
                  <span>Totaal</span>
                  <span>€ {getTotal().toFixed(2)}</span>
                </div>
              </div>
              <Button className="w-full mt-6 bg-[#f97316] hover:bg-[#ea580c] text-black font-bold py-6 rounded-xl" disabled>
                Betalen met iDEAL
              </Button>
              <p className="text-xs text-zinc-500 mt-3 text-center">
                Betaling via Mollie komt in de volgende fase.
              </p>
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
