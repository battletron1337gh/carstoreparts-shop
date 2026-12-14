'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/types/database';
import { ArrowLeft } from 'lucide-react';
import { Suspense } from 'react';

function EditCategoryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  return <EditCategoryContent id={id} router={router} />;
}

function EditCategoryContent({ id, router }: { id: string | null; router: ReturnType<typeof useRouter> }) {
  const supabase = createClient();

  const [category, setCategory] = useState<Category | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;

    async function fetchData() {
      const [{ data: catData }, { data: allCats }] = await Promise.all([
        supabase.from('categories').select('*').eq('id', id).single(),
        supabase.from('categories').select('*').order('sort_order'),
      ]);

      setCategory(catData as Category | null);
      setCategories((allCats || []).filter((c: Category) => c.id !== id) as Category[]);
      setLoading(false);
    }

    fetchData();
  }, [id, supabase]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);

    const form = new FormData(e.currentTarget);
    const parentId = form.get('parent_id') as string;
    const updates = {
      name: form.get('name') as string,
      slug: form.get('slug') as string,
      description: form.get('description') as string,
      parent_id: parentId || null,
      sort_order: parseInt(form.get('sort_order') as string) || 0,
    };

    const { error } = await supabase.from('categories').update(updates).eq('id', id);

    setSaving(false);

    if (error) {
      alert('Fout bij opslaan: ' + error.message);
    } else {
      router.push('/admin/categories');
    }
  }

  if (!id) {
    return (
      <div className="min-h-screen flex flex-col bg-black text-white items-center justify-center">
        <p className="text-zinc-500">Geen categorie ID opgegeven.</p>
        <Link href="/admin/categories" className="text-[#c8102e] hover:underline mt-2">
          Terug
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-black text-white items-center justify-center">
        <p className="text-zinc-500">Categorie laden...</p>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen flex flex-col bg-black text-white items-center justify-center">
        <p className="text-zinc-500">Categorie niet gevonden.</p>
        <Link href="/admin/categories" className="text-[#c8102e] hover:underline mt-2">
          Terug
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <header className="border-b border-white/10 bg-zinc-900/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">
            CarStore<span className="text-[#c8102e]">Parts</span> Admin
          </Link>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <Link href="/admin/categories" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white mb-6">
          <ArrowLeft className="w-4 h-4" /> Terug naar categorieën
        </Link>
        <h1 className="text-2xl font-bold mb-6">Categorie bewerken</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-300">Naam</label>
              <Input
                name="name"
                required
                defaultValue={category.name}
                className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-300">Slug</label>
              <Input
                name="slug"
                required
                defaultValue={category.slug}
                className="bg-white/5 border-white/10 text-white placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-zinc-300">Omschrijving</label>
            <textarea
              name="description"
              rows={3}
              defaultValue={category.description || ''}
              className="w-full px-3 py-2 border border-white/10 rounded-md text-sm bg-white/5 text-white placeholder:text-zinc-600"
              placeholder="Korte omschrijving voor SEO en overzicht"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-300">Sorteervolgorde</label>
              <Input
                name="sort_order"
                type="number"
                defaultValue={category.sort_order}
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-300">Parent categorie</label>
              <select
                name="parent_id"
                defaultValue={category.parent_id || ''}
                className="w-full px-3 py-2 border border-white/10 rounded-md text-sm bg-white/5 text-white"
              >
                <option value="" className="bg-zinc-900">Geen (hoofdcategorie)</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-zinc-900">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={saving} className="bg-[#c8102e] hover:bg-[#a00d24] text-black">
              {saving ? 'Opslaan...' : 'Wijzigingen opslaan'}
            </Button>
            <Link href="/admin/categories">
              <Button variant="outline" type="button" className="border-white/20 text-white hover:bg-white/5">
                Annuleren
              </Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function EditCategoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex flex-col bg-black text-white items-center justify-center"><p className="text-zinc-500">Laden...</p></div>}>
      <EditCategoryForm />
    </Suspense>
  );
}
