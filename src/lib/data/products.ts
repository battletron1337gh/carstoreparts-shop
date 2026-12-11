import { createClient } from '@/lib/supabase/server';
import { ProductWithDetails, Category } from '@/types/database';

function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }

  return data || [];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) {
    console.error('Error fetching category:', error);
    return null;
  }

  return data;
}

export async function getProducts(options?: {
  categoryId?: string;
  activeOnly?: boolean;
  limit?: number;
}): Promise<ProductWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  let query = supabase
    .from('products')
    .select(`
      *,
      category:category_id (*),
      oem_numbers:product_oem_numbers (*),
      article_numbers:product_article_numbers (*),
      tire_sizes:tire_sizes (*),
      compatibilities:product_compatibilities (*)
    `);

  if (options?.categoryId) {
    query = query.eq('category_id', options.categoryId);
  }

  if (options?.activeOnly !== false) {
    query = query.eq('is_active', true);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query.order('title', { ascending: true });

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }

  return (data || []) as ProductWithDetails[];
}

export async function getProductById(id: string): Promise<ProductWithDetails | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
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
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching product:', error);
    return null;
  }

  return data as ProductWithDetails;
}

export async function getProductBySku(sku: string): Promise<ProductWithDetails | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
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
    .eq('sku', sku)
    .single();

  if (error) {
    console.error('Error fetching product by SKU:', error);
    return null;
  }

  return data as ProductWithDetails;
}

export async function searchProducts(query: string): Promise<ProductWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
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
    .or(`title.ilike.%${query}%,description.ilike.%${query}%,brand.ilike.%${query}%`)
    .eq('is_active', true)
    .order('title', { ascending: true });

  if (error) {
    console.error('Error searching products:', error);
    return [];
  }

  return (data || []) as ProductWithDetails[];
}
