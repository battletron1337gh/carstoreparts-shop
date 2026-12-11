'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { Category, Product } from '@/types/database';

function EditProductForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const supabase = createClient();
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      if (!id) {
        setLoading(false);
        return;
      }
      const [{ data: productData }, { data: categoriesData }] = await Promise.all([
        supabase.from('products').select('*').eq('id', id).single(),
        supabase.from('categories').select('*').order('sort_order'),
      ]);
      setProduct(productData as Product);
      setCategories((categoriesData || []) as Category[]);
      setLoading(false);
    }
    init();
  }, [id, supabase]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!product) return;
    setSaving(true);

    const form = new FormData(e.currentTarget);
    const updates = {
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

    const { error } = await supabase.from('products').update(updates).eq('id', product.id);

    setSaving(false);

    if (error) {
      alert('Fout bij opslaan: ' + error.message);
    } else {
      router.push('/admin/products');
    }
  }

  async function deleteProduct() {
    if (!product) return;
    if (!confirm('Weet je zeker dat je dit product wilt verwijderen?')) return;
    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (error) {
      alert('Fout bij verwijderen: ' + error.message);
    } else {
      router.push('/admin/products');
    }
  }

  if (loading) return <p className="p-8">Laden...</p>;
  if (!product) return <p className="p-8">Product niet gevonden.</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">SKU</label>
          <Input name="sku" defaultValue={product.sku} required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Titel</label>
          <Input name="title" defaultValue={product.title} required />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Omschrijving</label>
        <textarea
          name="description"
          rows={4}
          className="w-full px-3 py-2 border rounded-md text-sm"
          defaultValue={product.description || ''}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Categorie</label>
        <select name="category_id" defaultValue={product.category_id || ''} className="w-full px-3 py-2 border rounded-md text-sm">
          <option value="">Geen categorie</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Verkoopprijs (excl. BTW)</label>
          <Input name="price_sell" type="number" step="0.01" required defaultValue={product.price_sell} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Inkoopprijs (excl. BTW)</label>
          <Input name="price_buy" type="number" step="0.01" defaultValue={product.price_buy} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">BTW %</label>
          <Input name="vat_rate" type="number" step="0.01" defaultValue={product.vat_rate} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Voorraad</label>
          <Input name="stock_quantity" type="number" defaultValue={product.stock_quantity} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Merk</label>
          <Input name="brand" defaultValue={product.brand || ''} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Leverancier</label>
          <Input name="supplier" defaultValue={product.supplier || ''} />
        </div>
      </div>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="is_active" defaultChecked={product.is_active} className="w-4 h-4" />
        <span className="text-sm">Actief</span>
      </label>

      <div className="flex gap-4 pt-4">
        <Button type="submit" disabled={saving}>
          {saving ? 'Opslaan...' : 'Wijzigingen opslaan'}
        </Button>
        <Link href="/admin/products">
          <Button variant="outline" type="button">Annuleren</Button>
        </Link>
        <Button type="button" variant="destructive" onClick={deleteProduct}>
          Verwijderen
        </Button>
      </div>
    </form>
  );
}

export default function EditProductPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="text-xl font-bold tracking-tight">CarStore Parts Admin</Link>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Product bewerken</h1>
        <Suspense fallback={<p>Laden...</p>}>
          <EditProductForm />
        </Suspense>
      </main>
    </div>
  );
}
