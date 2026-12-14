import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim() || '';

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [], query }, { status: 200 });
  }

  const supabase = createClient();

  // Search products by title, sku, brand
  const { data: products, error: productError } = await supabase
    .from('products')
    .select(`
      *,
      category:category_id (*),
      oem_numbers:product_oem_numbers (*),
      article_numbers:product_article_numbers (*),
      compatibilities:product_compatibilities (*)
    `)
    .or(`title.ilike.%${query}%,sku.ilike.%${query}%,brand.ilike.%${query}%`)
    .eq('is_active', true)
    .order('title', { ascending: true })
    .limit(50);

  if (productError) {
    console.error('Search products error:', productError);
    return NextResponse.json({ error: 'Zoeken mislukt' }, { status: 500 });
  }

  // Search by OEM number
  const { data: oemMatches, error: oemError } = await supabase
    .from('product_oem_numbers')
    .select('product_id')
    .ilike('oem_number', `%${query}%`)
    .limit(50);

  if (oemError) {
    console.error('Search OEM error:', oemError);
  }

  // Search by article number
  const { data: articleMatches, error: articleError } = await supabase
    .from('product_article_numbers')
    .select('product_id')
    .ilike('article_number', `%${query}%`)
    .limit(50);

  if (articleError) {
    console.error('Search article error:', articleError);
  }

  // Collect product IDs from OEM/article matches
  const matchedIds = new Set<string>();
  oemMatches?.forEach((m: { product_id: string }) => matchedIds.add(m.product_id));
  articleMatches?.forEach((m: { product_id: string }) => matchedIds.add(m.product_id));

  // Fetch full product details for matched IDs not already in products
  const existingIds = new Set(products.map((p: { id: string }) => p.id));
  const missingIds = Array.from(matchedIds).filter((id) => !existingIds.has(id));

  let matchedProducts: any[] = [];
  if (missingIds.length > 0) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        category:category_id (*),
        oem_numbers:product_oem_numbers (*),
        article_numbers:product_article_numbers (*),
        compatibilities:product_compatibilities (*)
      `)
      .in('id', missingIds)
      .eq('is_active', true);

    if (error) {
      console.error('Fetch matched products error:', error);
    } else {
      matchedProducts = data || [];
    }
  }

  const combined = [...products, ...matchedProducts];

  // Deduplicate by ID
  const seen = new Set<string>();
  const results = combined.filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });

  return NextResponse.json({ query, results, count: results.length }, { status: 200 });
}
