import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">CarStore Parts Admin</Link>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
        <div className="grid md:grid-cols-2 gap-6">
          <Link href="/admin/products">
            <div className="border rounded-lg p-6 hover:border-gray-400 transition">
              <h2 className="text-xl font-semibold mb-2">Producten</h2>
              <p className="text-gray-600">Beheer je assortiment, prijzen en voorraad.</p>
            </div>
          </Link>
          <Link href="/admin/orders">
            <div className="border rounded-lg p-6 hover:border-gray-400 transition">
              <h2 className="text-xl font-semibold mb-2">Bestellingen</h2>
              <p className="text-gray-600">Bekijk en verwerk klantbestellingen.</p>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
