'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Order, OrderLine } from '@/types/database';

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
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">CarStore Parts Admin</Link>
          <nav className="flex items-center gap-4">
            <Link href="/admin" className="text-sm text-gray-600 hover:text-black">Dashboard</Link>
            <Link href="/admin/products" className="text-sm text-gray-600 hover:text-black">Producten</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Bestellingen</h1>

        {loading ? (
          <p className="text-gray-500">Bestellingen laden...</p>
        ) : orders.length === 0 ? (
          <div className="border rounded-lg p-8 text-center text-gray-500">
            <p>Nog geen bestellingen.</p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-3">Ordernummer</th>
                  <th className="text-left p-3">Klant</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Totaal</th>
                  <th className="text-left p-3">Datum</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t">
                    <td className="p-3 font-mono">{order.order_number}</td>
                    <td className="p-3">{order.email}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-700 capitalize">
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3">€ {order.total_incl.toFixed(2)}</td>
                    <td className="p-3">{new Date(order.created_at).toLocaleDateString('nl-NL')}</td>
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
