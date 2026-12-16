'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { ProductWithDetails } from '@/types/database';
import { Plus, Pencil, Trash2, CheckSquare, Square, X, LogOut } from 'lucide-react';

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);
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

  function toggleSelection(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === products.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(products.map((p) => p.id)));
    }
  }

  async function deleteProduct(id: string) {
    if (!confirm('Weet je zeker dat je dit product wilt verwijderen?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert('Fout bij verwijderen: ' + error.message);
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  async function deleteSelected() {
    if (selected.size === 0) return;
    if (!confirm(`Weet je zeker dat je ${selected.size} producten wilt verwijderen?`)) return;

    setDeleting(true);
    const ids = Array.from(selected);
    const { error } = await supabase.from('products').delete().in('id', ids);
    setDeleting(false);

    if (error) {
      alert('Fout bij verwijderen: ' + error.message);
    } else {
      setProducts((prev) => prev.filter((p) => !selected.has(p.id)));
      setSelected(new Set());
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <header className="border-b border-white/10 bg-zinc-900/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">
            CarStore<span className="text-[#c8102e]">Parts</span> Admin
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/admin" className="text-sm text-zinc-400 hover:text-white">Dashboard</Link>
            <Link href="/admin/orders" className="text-sm text-zinc-400 hover:text-white">Orders</Link>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                router.replace('/admin/login');
              }}
              className="text-sm text-zinc-400 hover:text-white flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" /> Uitloggen
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold">Producten</h1>
          <Link href="/admin/products/nieuw">
            <Button className="bg-[#c8102e] hover:bg-[#a00d24] text-black w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" /> Nieuw product
            </Button>
          </Link>
        </div>

        {loading ? (
          <p className="text-zinc-500">Producten laden...</p>
        ) : products.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-8 text-center text-zinc-500 bg-white/[0.02]">
            <p>Nog geen producten.</p>
            <Link href="/admin/products/nieuw" className="text-[#c8102e] hover:underline mt-2 inline-block">
              Voeg het eerste product toe
            </Link>
          </div>
        ) : (
          <>
            {/* Bulk actions bar */}
            <div className="flex items-center justify-between mb-4 p-3 rounded-xl border border-white/10 bg-white/[0.02]">
              <button
                onClick={toggleAll}
                className="flex items-center gap-2 text-sm text-zinc-300 hover:text-white"
              >
                {selected.size === products.length ? (
                  <CheckSquare className="w-5 h-5 text-[#c8102e]" />
                ) : (
                  <Square className="w-5 h-5 text-zinc-500" />
                )}
                {selected.size > 0 ? `${selected.size} geselecteerd` : 'Alles selecteren'}
              </button>
              {selected.size > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={deleteSelected}
                  disabled={deleting}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  {deleting ? 'Bezig...' : (
                    <>
                      <Trash2 className="w-4 h-4 mr-2" /> Verwijderen
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block border border-white/10 rounded-2xl overflow-hidden bg-white/[0.02]">
              <table className="w-full text-sm">
                <thead className="bg-white/5">
                  <tr>
                    <th className="p-4 w-10"></th>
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
                      <td className="p-4">
                        <button onClick={() => toggleSelection(product.id)}>
                          {selected.has(product.id) ? (
                            <CheckSquare className="w-5 h-5 text-[#c8102e]" />
                          ) : (
                            <Square className="w-5 h-5 text-zinc-600" />
                          )}
                        </button>
                      </td>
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
                          <Link href={`/admin/products/edit?id=${product.id}`} className="text-[#c8102e] hover:text-[#a00d24]">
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

            {/* Mobile cards */}
            <div className="md:hidden grid gap-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className={`border rounded-2xl p-4 bg-white/[0.02] ${selected.has(product.id) ? 'border-[#c8102e]' : 'border-white/10'}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button onClick={() => toggleSelection(product.id)} className="shrink-0">
                        {selected.has(product.id) ? (
                          <CheckSquare className="w-5 h-5 text-[#c8102e]" />
                        ) : (
                          <Square className="w-5 h-5 text-zinc-600" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="font-medium text-white truncate">{product.title}</p>
                        <p className="text-xs font-mono text-zinc-500 truncate">{product.sku}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 px-2 py-1 rounded text-xs ${product.is_active ? 'bg-green-500/10 text-green-400' : 'bg-zinc-800 text-zinc-500'}`}>
                      {product.is_active ? 'Actief' : 'Inactief'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-y-2 text-sm mb-4">
                    <div>
                      <p className="text-zinc-500 text-xs">Categorie</p>
                      <p className="text-zinc-300">{product.category?.name || '-'}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs">Prijs (incl.)</p>
                      <p className="text-zinc-300">€ {(product.price_sell * (1 + product.vat_rate / 100)).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs">Voorraad</p>
                      <p className="text-zinc-300">{product.stock_quantity}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs">Artikelnummers</p>
                      <p className="text-zinc-300">{product.article_numbers?.length || 0}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/products/edit?id=${product.id}`}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 text-[#c8102e] text-sm font-medium hover:bg-white/10"
                    >
                      <Pencil className="w-4 h-4" /> Bewerken
                    </Link>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 text-red-400 text-sm font-medium hover:bg-red-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
