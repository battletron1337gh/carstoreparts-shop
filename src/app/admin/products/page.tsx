'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { ProductWithDetails } from '@/types/database';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:category_id (*),
          oem_numbers:product_oem_numbers (*),
          article_numbers:product_article_numbers (*),
          tire_sizes:tire_sizes (*),
          compatibilities:product_compatibilities (*)
        `)
        .order('title', { ascending: true });

      if (error) {
        console.error('Error fetching products:', error);
      } else {
        setProducts((data || []) as ProductWithDetails[]);
      }
      setLoading(false);
    }

    fetchProducts();
  }, [supabase]);

  async function deleteProduct(id: string) {
    if (!confirm('Weet je zeker dat je dit product wilt verwijderen?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert('Fout bij verwijderen: ' + error.message);
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">CarStore Parts Admin</Link>
          <nav className="flex items-center gap-4">
            <Link href="/admin" className="text-sm text-gray-600 hover:text-black">Dashboard</Link>
            <Link href="/admin/orders" className="text-sm text-gray-600 hover:text-black">Orders</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Producten</h1>
          <Link href="/admin/products/nieuw">
            <Button>+ Nieuw product</Button>
          </Link>
        </div>

        {loading ? (
          <p className="text-gray-500">Producten laden...</p>
        ) : products.length === 0 ? (
          <div className="border rounded-lg p-8 text-center text-gray-500">
            <p>Nog geen producten.</p>
            <Link href="/admin/products/nieuw" className="text-blue-600 hover:underline mt-2 inline-block">
              Voeg het eerste product toe
            </Link>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-3">SKU</th>
                  <th className="text-left p-3">Titel</th>
                  <th className="text-left p-3">Categorie</th>
                  <th className="text-left p-3">Prijs</th>
                  <th className="text-left p-3">Voorraad</th>
                  <th className="text-left p-3">Actief</th>
                  <th className="text-left p-3">Acties</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-t">
                    <td className="p-3 font-mono text-xs">{product.sku}</td>
                    <td className="p-3">{product.title}</td>
                    <td className="p-3">{product.category?.name || '-'}</td>
                    <td className="p-3">€ {(product.price_sell * (1 + product.vat_rate / 100)).toFixed(2)}</td>
                    <td className="p-3">{product.stock_quantity}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs ${product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        {product.is_active ? 'Ja' : 'Nee'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/products/edit?id=${product.id}`} className="text-blue-600 hover:underline">
                          Bewerk
                        </Link>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="text-red-600 hover:underline"
                        >
                          Verwijder
                        </button>
                      </div>
                    </td>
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
