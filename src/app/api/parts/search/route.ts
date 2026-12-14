import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const body = await request.json();
    const {
      licensePlate,
      brand,
      model,
      year,
      fuelType,
      categorySlug,
      categoryId,
    } = body;

    if (!brand || !model || !year) {
      return NextResponse.json(
        { error: 'Merk, model en bouwjaar zijn verplicht.' },
        { status: 400 }
      );
    }

    // Build compatibility query
    let query = supabase
      .from('product_compatibilities')
      .select(`
        *,
        product:product_id (
          *,
          category:category_id (*),
          oem_numbers:product_oem_numbers (*),
          article_numbers:product_article_numbers (*)
        )
      `)
      .ilike('brand', brand)
      .ilike('model', model);

    if (year) {
      query = query
        .or(`year_from.is.null, year_from.lte.${year}`)
        .or(`year_to.is.null, year_to.gte.${year}`);
    }

    if (fuelType) {
      query = query.or(`fuel_type.is.null, fuel_type.ilike.%${fuelType}%`);
    }

    if (categoryId) {
      query = query.eq('product.category_id', categoryId);
    }

    const { data: compatibilities, error } = await query;

    if (error) {
      console.error('Parts search error:', error);
      return NextResponse.json(
        { error: 'Zoeken naar onderdelen mislukt.' },
        { status: 500 }
      );
    }

    // Filter unique products and map confidence
    const productMap = new Map();
    (compatibilities || []).forEach((compat: any) => {
      if (!compat.product) return;
      const product = compat.product;
      if (productMap.has(product.id)) return;

      let confidence: 'certain' | 'likely' | 'uncertain' = 'likely';
      if (
        compat.type &&
        (compat.year_from || compat.year_to) &&
        (compat.fuel_type || compat.engine_code)
      ) {
        confidence = 'certain';
      } else if (!compat.type && !compat.year_from && !compat.year_to) {
        confidence = 'uncertain';
      }

      productMap.set(product.id, {
        ...product,
        compatibility: {
          type: compat.type,
          yearFrom: compat.year_from,
          yearTo: compat.year_to,
          fuelType: compat.fuel_type,
          engineCode: compat.engine_code,
          notes: compat.notes,
          confidence,
        },
      });
    });

    const products = Array.from(productMap.values());

    return NextResponse.json({
      success: true,
      count: products.length,
      vehicle: {
        licensePlate: licensePlate || null,
        brand,
        model,
        year,
        fuelType: fuelType || null,
      },
      products,
    });
  } catch (error) {
    console.error('Parts search route error:', error);
    return NextResponse.json(
      { error: 'Er is iets misgegaan bij het zoeken naar onderdelen.' },
      { status: 500 }
    );
  }
}
