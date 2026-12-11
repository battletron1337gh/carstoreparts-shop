'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { ProductWithDetails } from '@/types/database';
import { Plus, Pencil, Trash2 } from 'lucide-react';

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
    <div className="min-h-screen flex flex-col bg-black text-white">
      <header className="border-b border-white/10 bg-zinc-900/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">
            CarStore<span className="text-[#f97316]">Parts</span> Admin
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/admin" className="text-sm text-zinc-400 hover:text-white">Dashboard</Link>
            <Link href="/admin/orders" className="text-sm text-zinc-400 hover:text-white">Orders</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Producten</h1>
          <Link href="/admin/products/nieuw">
            <Button className="bg-[#f97316] hover:bg-[#ea580c] text-black">
              <Plus className="w-4 h-4 mr-2" /> Nieuw product
            </Button>
          </Link>
        </div>

        {loading ? (
          <p className="text-zinc-500">Producten laden...</p>
        ) : products.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-8 text-center text-zinc-500 bg-white/[0.02]">
            <p>Nog geen producten.</p>
            <Link href="/admin/products/nieuw" className="text-[#f97316] hover:underline mt-2 inline-block">
              Voeg het eerste product toe
            </Link>
          </div>
        ) : (
          <div className="border border-white/10 rounded-2xl overflow-hidden bg-white/[0.02]">
            <table className="w-full text-sm">
              <thead className="bg-white/5">
                <tr>
                  <th className="text-left p-4 font-medium text-zinc-400">SKU</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Titel</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Categorie</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Prijs</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Voorraad</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Actief</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Acties</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="p-4 font-mono text-xs text-zinc-500">{product.sku}</td>
                    <td className="p-4 text-white">{product.title}</td>
                    <td className="p-4 text-zinc-400">{product.category?.name || '-'}</td>
                    <td className="p-4">€ {(product.price_sell * (1 + product.vat_rate / 100)).toFixed(2)}</td>
                    <td className="p-4">{product.stock_quantity}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs ${product.is_active ? 'bg-green-500/10 text-green-400' : 'bg-zinc-800 text-zinc-500'}`}>
                        {product.is_active ? 'Ja' : 'Nee'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Link href={`/admin/products/edit?id=${product.id}`} className="text-[#f97316] hover:text-[#ea580c]">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button onClick={() => deleteProduct(product.id)} className="text-red-400 hover:text-red-300">
                          <Trash2 className="w-4 h-4" />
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
