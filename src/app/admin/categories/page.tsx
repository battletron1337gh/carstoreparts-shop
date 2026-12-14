'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/types/database';
import { Plus, Pencil, Trash2, Tags } from 'lucide-react';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchCategories() {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Error fetching categories:', error);
      } else {
        setCategories((data || []) as Category[]);
      }
      setLoading(false);
    }

    fetchCategories();
  }, [supabase]);

  async function deleteCategory(id: string) {
    if (!confirm('Weet je zeker dat je deze categorie wilt verwijderen? Producten kunnen hieraan gekoppeld zijn.')) return;
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) {
      alert('Fout bij verwijderen: ' + error.message);
    } else {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  }

  const topLevelCategories = categories.filter((c) => !c.parent_id);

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
            <Link href="/admin/orders" className="text-sm text-zinc-400 hover:text-white">Orders</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Categorieën</h1>
          <Link href="/admin/categories/nieuw">
            <Button className="bg-[#c8102e] hover:bg-[#a00d24] text-black">
              <Plus className="w-4 h-4 mr-2" /> Nieuwe categorie
            </Button>
          </Link>
        </div>

        {loading ? (
          <p className="text-zinc-500">Categorieën laden...</p>
        ) : categories.length === 0 ? (
          <div className="border border-white/10 rounded-2xl p-8 text-center text-zinc-500 bg-white/[0.02]">
            <Tags className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>Nog geen categorieën.</p>
            <Link href="/admin/categories/nieuw" className="text-[#c8102e] hover:underline mt-2 inline-block">
              Voeg de eerste categorie toe
            </Link>
          </div>
        ) : (
          <div className="border border-white/10 rounded-2xl overflow-hidden bg-white/[0.02]">
            <table className="w-full text-sm">
              <thead className="bg-white/5">
                <tr>
                  <th className="text-left p-4 font-medium text-zinc-400">Naam</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Slug</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Sorteer</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Parent</th>
                  <th className="text-left p-4 font-medium text-zinc-400">Acties</th>
                </tr>
              </thead>
              <tbody>
                {topLevelCategories.map((category) => (
                  <>
                    <tr key={category.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                      <td className="p-4 font-medium text-white">{category.name}</td>
                      <td className="p-4 font-mono text-xs text-zinc-500">{category.slug}</td>
                      <td className="p-4">{category.sort_order}</td>
                      <td className="p-4 text-zinc-500">-</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Link href={`/admin/categories/edit?id=${category.id}`} className="text-[#c8102e] hover:text-[#a00d24]">
                            <Pencil className="w-4 h-4" />
                          </Link>
                          <button onClick={() => deleteCategory(category.id)} className="text-red-400 hover:text-red-300">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {categories
                      .filter((c) => c.parent_id === category.id)
                      .map((sub) => (
                        <tr key={sub.id} className="border-t border-white/5 hover:bg-white/[0.02] bg-white/[0.01]">
                          <td className="p-4 pl-10 text-zinc-300">↳ {sub.name}</td>
                          <td className="p-4 pl-10 font-mono text-xs text-zinc-500">{sub.slug}</td>
                          <td className="p-4">{sub.sort_order}</td>
                          <td className="p-4 text-zinc-500">{category.name}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <Link href={`/admin/categories/edit?id=${sub.id}`} className="text-[#c8102e] hover:text-[#a00d24]">
                                <Pencil className="w-4 h-4" />
                              </Link>
                              <button onClick={() => deleteCategory(sub.id)} className="text-red-400 hover:text-red-300">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
