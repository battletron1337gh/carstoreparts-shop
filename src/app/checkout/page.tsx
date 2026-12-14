'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Header } from '@/components/header';
import { useCart } from '@/lib/cart-context';
import { Package, Truck, CreditCard, Loader2 } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getVatAmount, getTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    postalCode: '',
    city: '',
    company: '',
    vatNumber: '',
  });

  const total = getTotal();

  function updateField(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.address || !formData.postalCode || !formData.city) {
      setError('Vul alle verplichte velden in.');
      return;
    }

    if (items.length === 0) {
      setError('Je winkelwagen is leeg.');
      return;
    }

    setLoading(true);

    try {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
      const orderId = `ord_${Date.now()}`;

      const response = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: {
            currency: 'EUR',
            value: total.toFixed(2),
          },
          description: `Bestelling ${orderId} — CarStore Parts`,
          redirectUrl: `${siteUrl}/betalen/${orderId}/`,
          webhookUrl: `${siteUrl}/api/payments/webhook`,
          metadata: {
            orderId,
            customer: formData,
            items: items.map((item) => ({
              product_id: item.product_id,
              sku: item.sku,
              title: item.title,
              quantity: item.quantity,
              unit_price_excl: item.unit_price_excl,
              vat_rate: item.vat_rate,
            })),
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Betaling starten mislukt');
      }

      if (data.checkoutUrl) {
        clearCart();
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('Geen betaal-URL ontvangen');
      }
    } catch (err: any) {
      setError(err.message || 'Er is iets misgegaan. Probeer het opnieuw.');
      setLoading(false);
    }
  }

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
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#c8102e] text-black rounded-xl font-semibold hover:bg-[#a00d24] transition-colors"
            >
              Ga terug naar de shop
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#c8102e]/10 flex items-center justify-center text-[#c8102e] text-sm">1</span>
                  Factuur- & bezorgadres
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Voornaam *" required value={formData.firstName} onChange={(e) => updateField('firstName', e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                  <Input placeholder="Achternaam *" required value={formData.lastName} onChange={(e) => updateField('lastName', e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                </div>
                <Input placeholder="E-mail *" type="email" required value={formData.email} onChange={(e) => updateField('email', e.target.value)} className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <Input placeholder="Telefoon" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <Input placeholder="Adres *" required value={formData.address} onChange={(e) => updateField('address', e.target.value)} className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <Input placeholder="Postcode *" required value={formData.postalCode} onChange={(e) => updateField('postalCode', e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                  <Input placeholder="Plaats *" required value={formData.city} onChange={(e) => updateField('city', e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                </div>
              </div>

              <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#c8102e]/10 flex items-center justify-center text-[#c8102e] text-sm">2</span>
                  Bedrijf (optioneel)
                </h2>
                <Input placeholder="Bedrijfsnaam" value={formData.company} onChange={(e) => updateField('company', e.target.value)} className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
                <Input placeholder="BTW-nummer" value={formData.vatNumber} onChange={(e) => updateField('vatNumber', e.target.value)} className="mt-4 bg-white/5 border-white/10 text-white placeholder:text-zinc-600" />
              </div>

              <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02]">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#c8102e]/10 flex items-center justify-center text-[#c8102e] text-sm">3</span>
                  Verzending
                </h2>
                <label className="flex items-center gap-4 p-4 rounded-xl border border-white/10 bg-white/5 cursor-pointer hover:border-[#c8102e]/30 transition-colors">
                  <Truck className="w-6 h-6 text-[#c8102e]" />
                  <div className="flex-1">
                    <p className="font-medium">Standaard verzending</p>
                    <p className="text-sm text-zinc-500">Berekend na bestelling</p>
                  </div>
                  <input type="radio" name="shipping" defaultChecked className="w-5 h-5 accent-[#c8102e]" />
                </label>
              </div>
            </div>

            <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02] h-fit lg:sticky lg:top-28">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#c8102e]" />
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
                  <span>€ {total.toFixed(2)}</span>
                </div>
              </div>
              {error && (
                <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-[#c8102e] hover:bg-[#a00d24] text-black font-bold py-6 rounded-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> Bezig...
                  </span>
                ) : (
                  'Betalen met iDEAL'
                )}
              </Button>
              <p className="text-xs text-zinc-500 mt-3 text-center">
                Veilig betalen via Mollie. Je wordt doorgestuurd naar je bank.
              </p>
            </div>
          </form>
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
