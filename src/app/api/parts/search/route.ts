import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCatalogArticles, getCategoriesForKtype, PlanPartsArticle } from '@/lib/plan-parts';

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

    // Fetch aftermarket articles from plan.parts if ktype is known
    let aftermarketArticles: PlanPartsArticle[] = [];
    if (body.ktype) {
      try {
        const categories = await getCategoriesForKtype(body.ktype);
        const popularNames = ['brake pad', 'oil filter', 'air filter', 'wiper blade', 'spark plug'];
        const popularCategories = categories.filter((c) =>
          popularNames.some((name) => c.name.toLowerCase().includes(name))
        );

        const limitPerCategory = 5;
        for (const cat of popularCategories.slice(0, 4)) {
          const articles = await getCatalogArticles({
            ktype: body.ktype,
            pt_id: cat.pt_id,
            limit: limitPerCategory,
          });
          aftermarketArticles.push(...articles);
        }
      } catch (err) {
        console.error('plan.parts catalog articles error:', err);
      }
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
        ktype: body.ktype || null,
      },
      products,
      aftermarket: aftermarketArticles.map((article) => ({
        id: `pp_${article.art_id}`,
        title: article.name,
        brand: article.brand,
        supplier: article.supplier,
        number: article.number,
        category: article.category,
        fittingPosition: article.fitting_position,
        criteria: article.vehicle_criteria || [],
        source: 'plan.parts',
        confidence: 'likely',
      })),
    });
  } catch (error) {
    console.error('Parts search route error:', error);
    return NextResponse.json(
      { error: 'Er is iets misgegaan bij het zoeken naar onderdelen.' },
      { status: 500 }
    );
  }
}
