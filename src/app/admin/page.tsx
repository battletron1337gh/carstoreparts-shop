import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Package, ShoppingBag, Tags } from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <header className="border-b border-white/10 bg-zinc-900/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            CarStore<span className="text-[#c8102e]">Parts</span> Admin
          </Link>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
        <div className="grid md:grid-cols-3 gap-6">
          <Link href="/admin/products">
            <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02] hover:border-[#c8102e]/30 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#c8102e]/10 flex items-center justify-center mb-4">
                <Package className="w-6 h-6 text-[#c8102e]" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Producten</h2>
              <p className="text-zinc-400">Beheer je assortiment, prijzen en voorraad.</p>
            </div>
          </Link>
          <Link href="/admin/categories">
            <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02] hover:border-[#c8102e]/30 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#c8102e]/10 flex items-center justify-center mb-4">
                <Tags className="w-6 h-6 text-[#c8102e]" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Categorieën</h2>
              <p className="text-zinc-400">Beheer categorieën en subcategorieën.</p>
            </div>
          </Link>
          <Link href="/admin/orders">
            <div className="border border-white/10 rounded-2xl p-6 bg-white/[0.02] hover:border-[#c8102e]/30 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#c8102e]/10 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#c8102e]" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Bestellingen</h2>
              <p className="text-zinc-400">Bekijk en verwerk klantbestellingen.</p>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
