'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Order, OrderLine } from '@/types/database';
import { ShoppingBag } from 'lucide-react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<(Order & { order_lines: OrderLine[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchOrders() {
      const { data, error } = await supabase
        .from('orders')
        .select(`*, order_lines:order_lines(*)`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
      } else {
        setOrders((data || []) as (Order & { order_lines: OrderLine[] })[]);
      }
      setLoading(false);
    }
    fetchOrders();
  }, [supabase]);

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <header className="border-b border-white/10 bg-zinc-900/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">
            CarStore<span className="text-[#c8102e]">Parts</span> Admin
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/admin" className="text-sm text-zinc-400 hover:text-white">Dashboard</Link>
            <Link href="/admin/products" className="text-sm text-zinc-400 hover:text-white">Producten</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Bestellingen</h1>

        {loading ? (
          <p className="text-zinc-500">Bestellingen laden...</p>
        ) : orders.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-16 text-center text-zinc-500 bg-white/[0.02]">
            <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg">Nog geen bestellingen.</p>
          </div>
        ) : (
          <div className="border border-white/10 rounded-2xl overflow-hidden bg-white/[0.02]">
            <table className="w-full text-sm">
              <thead className="bg-white/5">
                <tr>
                  <th className="text-left p-4 font-medium text-zinc-400">Ordernummer</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Klant</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Status</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Totaal</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Datum</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="p-4 font-mono text-zinc-300">{order.order_number}</td>
                    <td className="p-4">{order.email}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 rounded text-xs bg-zinc-800 text-zinc-300 capitalize">
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4">€ {order.total_incl.toFixed(2)}</td>
                    <td className="p-4 text-zinc-400">{new Date(order.created_at).toLocaleDateString('nl-NL')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
