'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/types/database';

export default function NewProductPage() {
  const router = useRouter();
  const supabase = createClient();
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from('categories').select('*').order('sort_order');
      setCategories((data || []) as Category[]);
    }
    fetchCategories();
  }, [supabase]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    const form = new FormData(e.currentTarget);
    const product = {
      sku: form.get('sku') as string,
      title: form.get('title') as string,
      description: form.get('description') as string,
      category_id: form.get('category_id') as string || null,
      price_sell: parseFloat(form.get('price_sell') as string) || 0,
      price_buy: parseFloat(form.get('price_buy') as string) || 0,
      vat_rate: parseFloat(form.get('vat_rate') as string) || 21,
      stock_quantity: parseInt(form.get('stock_quantity') as string) || 0,
      brand: form.get('brand') as string,
      supplier: form.get('supplier') as string,
      is_active: form.get('is_active') === 'on',
    };

    const { error } = await supabase.from('products').insert(product);

    setSaving(false);

    if (error) {
      alert('Fout bij opslaan: ' + error.message);
    } else {
      router.push('/admin/products');
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">CarStore Parts Admin</Link>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Nieuw product</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">SKU</label>
              <Input name="sku" required placeholder="Bijv. BOSCH-001" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Titel</label>
              <Input name="title" required placeholder="Bijv. Remblokken voor" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Omschrijving</label>
            <textarea
              name="description"
              rows={4}
              className="w-full px-3 py-2 border rounded-md text-sm"
              placeholder="Productomschrijving"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Categorie</label>
            <select name="category_id" className="w-full px-3 py-2 border rounded-md text-sm">
              <option value="">Geen categorie</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Verkoopprijs (excl. BTW)</label>
              <Input name="price_sell" type="number" step="0.01" required defaultValue="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Inkoopprijs (excl. BTW)</label>
              <Input name="price_buy" type="number" step="0.01" defaultValue="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">BTW %</label>
              <Input name="vat_rate" type="number" step="0.01" defaultValue="21" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Voorraad</label>
              <Input name="stock_quantity" type="number" defaultValue="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Merk</label>
              <Input name="brand" placeholder="Bijv. Bosch" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Leverancier</label>
              <Input name="supplier" placeholder="Bijv. AutoParts BV" />
            </div>
          </div>

          <label className="flex items-center gap-2">
            <input type="checkbox" name="is_active" defaultChecked className="w-4 h-4" />
            <span className="text-sm">Actief</span>
          </label>

          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={saving}>
              {saving ? 'Opslaan...' : 'Product opslaan'}
            </Button>
            <Link href="/admin/products">
              <Button variant="outline" type="button">Annuleren</Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
