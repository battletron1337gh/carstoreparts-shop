import { createClient } from '@/lib/supabase/server';

const PLAN_PARTS_BASE_URL = 'https://plan.parts/api/v1';

function getApiKey(): string {
  const key = process.env.PLAN_PARTS_API_KEY;
  if (!key) {
    throw new Error('PLAN_PARTS_API_KEY is not configured');
  }
  // The actual API endpoints require the part after the pipe (e.g. "j6YnzD4..."),
  // while the ping/system endpoint accepts the full "2901|..." form.
  return key.includes('|') ? key.split('|')[1] : key;
}

interface PlanPartsResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    fields?: Record<string, string[]>;
  };
  message?: string;
}

async function planPartsRequest<T>(
  endpoint: string,
  options?: { method?: 'GET' | 'POST'; body?: Record<string, unknown>; params?: Record<string, string | number | undefined> }
): Promise<PlanPartsResponse<T>> {
  const key = getApiKey();
  const url = new URL(`${PLAN_PARTS_BASE_URL}${endpoint}`);

  if (options?.params) {
    Object.entries(options.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    });
  }

  const startTime = Date.now();
  const response = await fetch(url.toString(), {
    method: options?.method || 'GET',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });

  const responseTime = Date.now() - startTime;
  const data = (await response.json()) as PlanPartsResponse<T>;

  // Log usage
  try {
    const supabase = createClient();
    const tokensUsed = estimateTokens(endpoint);
    await supabase.from('api_usage_log').insert({
      provider: 'plan.parts',
      endpoint,
      tokens_used: data.success ? tokensUsed : 0,
      cost_usd: 0,
      request_path: url.pathname + url.search,
      response_status: response.status,
      cached: false,
    });
  } catch (err) {
    console.error('Failed to log plan.parts usage:', err);
  }

  return data;
}

function estimateTokens(endpoint: string): number {
  if (endpoint.includes('/ping') || endpoint.includes('/health')) return 0;
  if (endpoint.includes('/catalog/brands') || endpoint.includes('/catalog/models') || endpoint.includes('/catalog/modifications')) return 1;
  if (endpoint.includes('/ktype')) return 1;
  if (endpoint.includes('/catalog/categories') || endpoint.includes('/catalog/suppliers')) return 1;
  if (endpoint.includes('/articles/') || endpoint.includes('/search') || endpoint.includes('/analogs') || endpoint.includes('/catalog/articles')) return 2;
  return 1;
}

// --- Cache helpers ---

async function getCachedResponse<T>(provider: string, endpoint: string, cacheKey: string): Promise<T | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('api_cache')
      .select('response_data')
      .eq('provider', provider)
      .eq('endpoint', endpoint)
      .eq('cache_key', cacheKey)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (data?.response_data) {
      return data.response_data as T;
    }
  } catch (err) {
    console.error('Cache read error:', err);
  }
  return null;
}

async function setCachedResponse<T>(
  provider: string,
  endpoint: string,
  cacheKey: string,
  responseData: T,
  ttlDays = 30
): Promise<void> {
  try {
    const supabase = createClient();
    const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from('api_cache').upsert(
      {
        provider,
        endpoint,
        cache_key: cacheKey,
        response_data: responseData,
        expires_at: expiresAt,
      },
      { onConflict: 'provider, endpoint, cache_key' }
    );
  } catch (err) {
    console.error('Cache write error:', err);
  }
}

// --- Vehicle / K-Type ---

export interface PlanPartsBrand {
  brand: string;
  mfa_id: number;
}

export async function getBrands(): Promise<PlanPartsBrand[]> {
  const cacheKey = 'all';
  const cached = await getCachedResponse<PlanPartsBrand[]>('plan.parts', '/aftermarket/catalog/brands', cacheKey);
  if (cached) return cached;

  const res = await planPartsRequest<{ count: number; results: PlanPartsBrand[] }>('/aftermarket/catalog/brands');
  if (!res.success || !res.data) {
    console.error('plan.parts brands error:', res.error);
    return [];
  }
  await setCachedResponse('plan.parts', '/aftermarket/catalog/brands', cacheKey, res.data.results, 90);
  return res.data.results;
}

const BRAND_ALIASES: Record<string, string[]> = {
  VOLKSWAGEN: ['VW'],
  VW: ['VOLKSWAGEN'],
  MERCEDES: ['MERCEDES-BENZ'],
  'MERCEDES BENZ': ['MERCEDES-BENZ'],
  OPEL: ['VAUXHALL'],
  VAUXHALL: ['OPEL'],
  CITROEN: ['CITROËN'],
  CITROËN: ['CITROEN'],
  RENAULT: ['RENAULT'],
  PEUGEOT: ['PEUGEOT'],
  FORD: ['FORD'],
  BMW: ['BMW'],
  AUDI: ['AUDI'],
  TOYOTA: ['TOYOTA'],
  NISSAN: ['NISSAN'],
  HONDA: ['HONDA'],
  HYUNDAI: ['HYUNDAI'],
  KIA: ['KIA'],
  SEAT: ['SEAT'],
  SKODA: ['SKODA'],
};

export async function findBrand(brandName: string): Promise<PlanPartsBrand | null> {
  const brands = await getBrands();
  const normalized = brandName.toUpperCase().trim();

  // Exact match
  const exact = brands.find((b) => b.brand.toUpperCase() === normalized);
  if (exact) return exact;

  // Alias match
  const aliases = BRAND_ALIASES[normalized] || [];
  for (const alias of aliases) {
    const match = brands.find((b) => b.brand.toUpperCase() === alias);
    if (match) return match;
  }

  // Contains match
  const contains = brands.find((b) => b.brand.toUpperCase().includes(normalized));
  if (contains) return contains;

  // Reverse contains: search term is contained in brand name
  const reverseContains = brands.find((b) => normalized.includes(b.brand.toUpperCase()));
  if (reverseContains) return reverseContains;

  return null;
}

export interface PlanPartsModel {
  mfa_id: number;
  ms_id: number;
  name: string;
  year_from: string | null;
  year_to: string | null;
}

export async function getModels(mfaId: number): Promise<PlanPartsModel[]> {
  const cacheKey = `mfa_${mfaId}`;
  const cached = await getCachedResponse<PlanPartsModel[]>('plan.parts', '/aftermarket/catalog/models', cacheKey);
  if (cached) return cached;

  const res = await planPartsRequest<{ count: number; results: PlanPartsModel[] }>('/aftermarket/catalog/models', {
    params: { mfa_id: mfaId },
  });
  if (!res.success || !res.data) {
    console.error('plan.parts models error:', res.error);
    return [];
  }
  await setCachedResponse('plan.parts', '/aftermarket/catalog/models', cacheKey, res.data.results, 90);
  return res.data.results;
}

export async function findModel(
  mfaId: number,
  modelName: string,
  year?: number
): Promise<PlanPartsModel | null> {
  const models = await getModels(mfaId);
  const normalized = modelName.toUpperCase().trim();

  // Exact or near-exact match
  const exact = models.find((m) => m.name.toUpperCase().startsWith(normalized + ' '));
  if (exact) return exact;

  // Contains match
  const contains = models.filter((m) => m.name.toUpperCase().includes(normalized));

  if (year && contains.length > 1) {
    const yearStr = String(year);
    const yearMatch = contains.find((m) => {
      if (!m.year_from) return false;
      const from = parseInt(m.year_from.slice(0, 4), 10);
      const to = m.year_to ? parseInt(m.year_to.slice(0, 4), 10) : new Date().getFullYear();
      return year >= from && year <= to;
    });
    if (yearMatch) return yearMatch;
  }

  return contains[0] || null;
}

export interface PlanPartsModification {
  mod_id: number;
  model: string;
  type: string;
  year_from: string;
  year_to: string | null;
  kw: number | null;
  hp: number | null;
  ccm: number | null;
  fuel: string | null;
  engine_code: string | null;
  ktype: string | null;
  body: string | null;
}

export async function getModifications(msId: number): Promise<PlanPartsModification[]> {
  const cacheKey = `ms_${msId}`;
  const cached = await getCachedResponse<PlanPartsModification[]>('plan.parts', '/aftermarket/catalog/modifications', cacheKey);
  if (cached) return cached;

  const res = await planPartsRequest<{ count: number; results: PlanPartsModification[] }>('/aftermarket/catalog/modifications', {
    params: { ms_id: msId },
  });
  if (!res.success || !res.data) {
    console.error('plan.parts modifications error:', res.error);
    return [];
  }
  await setCachedResponse('plan.parts', '/aftermarket/catalog/modifications', cacheKey, res.data.results, 90);
  return res.data.results;
}

export async function findBestModification(
  msId: number,
  options?: { year?: number; kw?: number | null; ccm?: number | null; fuelType?: string | null }
): Promise<PlanPartsModification | null> {
  const mods = await getModifications(msId);
  if (mods.length === 0) return null;

  if (!options) return mods[0];

  const fuelMap: Record<string, string> = {
    petrol: 'Benzine',
    diesel: 'Diesel',
    electric: 'Elektriciteit',
    hybrid: 'Hybride',
    lpg: 'LPG',
    cng: 'CNG',
  };

  let scored = mods.map((mod) => {
    let score = 0;
    if (options.year && mod.year_from) {
      const from = parseInt(mod.year_from.slice(0, 4), 10);
      const to = mod.year_to ? parseInt(mod.year_to.slice(0, 4), 10) : new Date().getFullYear();
      if (options.year >= from && options.year <= to) score += 10;
    }
    if (options.kw && mod.kw && Math.abs(mod.kw - options.kw) <= 5) score += 5;
    if (options.ccm && mod.ccm && Math.abs(mod.ccm - options.ccm) <= 100) score += 5;
    if (options.fuelType && mod.fuel) {
      const localFuel = fuelMap[options.fuelType.toLowerCase()] || options.fuelType;
      if (mod.fuel.toLowerCase().includes(localFuel.toLowerCase())) score += 5;
    }
    return { mod, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.mod || mods[0];
}

export interface PlanPartsKtypeSearchResult {
  count: number;
  limit: number;
  results: Array<{
    ktype: string;
    brand: string;
    model: string;
    type: string;
    year_from: string;
    year_to: string | null;
    engine_code: string | null;
    kw: number | null;
    ccm: number | null;
    fuel: string | null;
  }>;
}

export async function searchKtype(params: {
  brand?: string;
  model?: string;
  year?: number;
  ktype?: string;
}): Promise<PlanPartsKtypeSearchResult | null> {
  const cacheKey = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}_${v}`)
    .join('_');

  const cached = await getCachedResponse<PlanPartsKtypeSearchResult>('plan.parts', '/aftermarket/ktype', cacheKey);
  if (cached) return cached;

  const res = await planPartsRequest<PlanPartsKtypeSearchResult>('/aftermarket/ktype', {
    params,
  });
  if (!res.success || !res.data) {
    console.error('plan.parts ktype error:', res.error);
    return null;
  }
  await setCachedResponse('plan.parts', '/aftermarket/ktype', cacheKey, res.data, 30);
  return res.data;
}

// --- Parts catalog ---

export interface PlanPartsCategory {
  pt_id: number;
  name: string;
  article_count?: number;
}

export async function getCategoriesForKtype(ktype: string): Promise<PlanPartsCategory[]> {
  const cacheKey = ktype;
  const cached = await getCachedResponse<PlanPartsCategory[]>('plan.parts', '/aftermarket/catalog/categories', cacheKey);
  if (cached) return cached;

  const res = await planPartsRequest<{ count: number; results: PlanPartsCategory[] }>('/aftermarket/catalog/categories', {
    params: { ktype },
  });
  if (!res.success || !res.data) {
    console.error('plan.parts categories error:', res.error);
    return [];
  }
  await setCachedResponse('plan.parts', '/aftermarket/catalog/categories', cacheKey, res.data.results, 30);
  return res.data.results;
}

export interface PlanPartsArticle {
  art_id: number;
  brand: string;
  number: string;
  name: string;
  supplier: string;
  category: string;
  fitting_position?: string | null;
  vehicle_criteria?: Array<{ criteria_name: string; value: string; unit?: string | null }>;
}

export async function getCatalogArticles(params: {
  ktype: string;
  pt_id?: number;
  limit?: number;
}): Promise<PlanPartsArticle[]> {
  const cacheKey = `${params.ktype}_${params.pt_id || 'all'}_${params.limit || 20}`;
  const cached = await getCachedResponse<PlanPartsArticle[]>('plan.parts', '/aftermarket/catalog/articles', cacheKey);
  if (cached) return cached;

  const requestParams: Record<string, string | number> = {
    ktype: params.ktype,
    limit: params.limit || 20,
  };
  if (params.pt_id) {
    requestParams.pt_id = params.pt_id;
  }

  const res = await planPartsRequest<{ count: number; results: any[] }>('/aftermarket/catalog/articles', {
    params: requestParams,
  });
  if (!res.success || !res.data) {
    console.error('plan.parts catalog articles error:', res.error);
    return [];
  }

  const articles: PlanPartsArticle[] = res.data.results.map((item) => ({
    art_id: item.art_id,
    brand: item.brand,
    number: item.article_nr || item.number || '',
    name: item.product_name || item.name || '',
    supplier: item.sup_id ? String(item.sup_id) : item.brand,
    category: item.category || '',
    fitting_position: item.fitting_position || null,
    vehicle_criteria: item.vehicle_criteria || [],
  }));

  await setCachedResponse('plan.parts', '/aftermarket/catalog/articles', cacheKey, articles, 14);
  return articles;
}

export async function searchArticles(query: string): Promise<PlanPartsArticle[]> {
  const cacheKey = query;
  const cached = await getCachedResponse<PlanPartsArticle[]>('plan.parts', '/aftermarket/search', cacheKey);
  if (cached) return cached;

  const res = await planPartsRequest<{ count: number; results: PlanPartsArticle[] }>('/aftermarket/search', {
    params: { q: query },
  });
  if (!res.success || !res.data) {
    console.error('plan.parts search error:', res.error);
    return [];
  }
  await setCachedResponse('plan.parts', '/aftermarket/search', cacheKey, res.data.results, 30);
  return res.data.results;
}

export async function getArticleAnalogs(number: string, brand: string): Promise<PlanPartsArticle[]> {
  const cacheKey = `${brand}_${number}`;
  const cached = await getCachedResponse<PlanPartsArticle[]>('plan.parts', '/aftermarket/analogs', cacheKey);
  if (cached) return cached;

  const res = await planPartsRequest<{ count: number; results: PlanPartsArticle[] }>('/aftermarket/analogs', {
    params: { number, brand },
  });
  if (!res.success || !res.data) {
    console.error('plan.parts analogs error:', res.error);
    return [];
  }
  await setCachedResponse('plan.parts', '/aftermarket/analogs', cacheKey, res.data.results, 30);
  return res.data.results;
}

// --- High-level resolver ---

export interface ResolvedVehicle {
  brand: string;
  model: string;
  year?: number;
  ktype?: string | null;
  modification?: PlanPartsModification | null;
  source: 'rdw_only' | 'plan.parts';
}

export async function resolveVehicle(
  brand: string,
  model: string,
  year?: number,
  kw?: number | null,
  ccm?: number | null,
  fuelType?: string | null
): Promise<ResolvedVehicle> {
  const result: ResolvedVehicle = {
    brand,
    model,
    year,
    source: 'rdw_only',
  };

  try {
    const brandMatch = await findBrand(brand);
    if (!brandMatch) return result;

    const modelMatch = await findModel(brandMatch.mfa_id, model, year);
    if (!modelMatch) return result;

    const mod = await findBestModification(modelMatch.ms_id, { year, kw, ccm, fuelType });
    if (!mod) return result;

    result.ktype = mod.ktype;
    result.modification = mod;
    result.source = 'plan.parts';
  } catch (err) {
    console.error('resolveVehicle error:', err);
  }

  return result;
}
