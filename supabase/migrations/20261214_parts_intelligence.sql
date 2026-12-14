-- Car Store Parts Intelligence — database uitbreiding
-- Doel: kenteken-gebaseerde onderdelenvinder met caching, K-Type mapping en compatibiliteit

-- Voertuigen zoals opgehaald uit RDW, genormaliseerd en gecachet
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  license_plate TEXT UNIQUE NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  vehicle_type TEXT,
  type TEXT,
  variant TEXT,
  uitvoering TEXT,
  year INT,
  first_registration_date DATE,
  fuel_type TEXT,
  engine_capacity INT,
  engine_power_kw NUMERIC(8,2),
  cylinders INT,
  mass_ready INT,
  doors INT,
  vin TEXT,
  k_type TEXT,
  kba_hsn TEXT,
  kba_tsn TEXT,
  source_data JSONB,
  last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicles_license_plate ON vehicles(license_plate);
CREATE INDEX IF NOT EXISTS idx_vehicles_k_type ON vehicles(k_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_brand_model ON vehicles(brand, model);

-- Meerdere K-Types / identificatienummers per voertuig ( soms meerdere varianten )
CREATE TABLE IF NOT EXISTS vehicle_identifiers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  identifier_type TEXT NOT NULL CHECK (identifier_type IN ('k_type', 'kba_hsn', 'kba_tsn', 'vin', 'rdw_type', 'rdw_variant')),
  identifier_value TEXT NOT NULL,
  confidence NUMERIC(3,2) NOT NULL DEFAULT 1.00 CHECK (confidence >= 0 AND confidence <= 1),
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(vehicle_id, identifier_type, identifier_value)
);

CREATE INDEX IF NOT EXISTS idx_vehicle_identifiers_value ON vehicle_identifiers(identifier_value);

-- Cache voor externe API responses (plan.parts, vehiclesdb, etc.)
CREATE TABLE IF NOT EXISTS api_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  cache_key TEXT NOT NULL,
  request_hash TEXT,
  response_data JSONB NOT NULL,
  tokens_used INT DEFAULT 0,
  cost_usd NUMERIC(10,6) DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(provider, endpoint, cache_key)
);

CREATE INDEX IF NOT EXISTS idx_api_cache_lookup ON api_cache(provider, endpoint, cache_key);
CREATE INDEX IF NOT EXISTS idx_api_cache_expires ON api_cache(expires_at);

-- Gekoppelde matches tussen producten en voertuigen (met bron en betrouwbaarheid)
CREATE TABLE IF NOT EXISTS product_vehicle_matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  k_type TEXT,
  match_source TEXT NOT NULL CHECK (match_source IN ('oem_number', 'aftermarket_cross', 'manual', 'compatibility_table', 'plan_parts_api')),
  confidence TEXT NOT NULL CHECK (confidence IN ('certain', 'likely', 'uncertain')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, vehicle_id, k_type, match_source)
);

CREATE INDEX IF NOT EXISTS idx_product_vehicle_matches_product ON product_vehicle_matches(product_id);
CREATE INDEX IF NOT EXISTS idx_product_vehicle_matches_vehicle ON product_vehicle_matches(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_product_vehicle_matches_k_type ON product_vehicle_matches(k_type);

-- Log van alle kenteken- en onderdelenzoekopdrachten voor monitoring
CREATE TABLE IF NOT EXISTS vehicle_queries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  license_plate TEXT NOT NULL,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  ip_hash TEXT,
  user_agent TEXT,
  source TEXT NOT NULL DEFAULT 'web',
  success BOOLEAN NOT NULL DEFAULT FALSE,
  error_message TEXT,
  response_time_ms INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicle_queries_plate ON vehicle_queries(license_plate);
CREATE INDEX IF NOT EXISTS idx_vehicle_queries_created ON vehicle_queries(created_at DESC);

-- Cache voor opgehaalde onderdelencatalogus-data
CREATE TABLE IF NOT EXISTS parts_catalog_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL,
  k_type TEXT NOT NULL,
  category_slug TEXT,
  query_params JSONB,
  response_data JSONB NOT NULL,
  tokens_used INT DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(provider, k_type, category_slug, query_params)
);

CREATE INDEX IF NOT EXISTS idx_parts_catalog_lookup ON parts_catalog_cache(provider, k_type, category_slug);

-- Kostentracking per API request
CREATE TABLE IF NOT EXISTS api_usage_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  tokens_used INT NOT NULL DEFAULT 0,
  cost_usd NUMERIC(10,6) NOT NULL DEFAULT 0,
  request_path TEXT,
  response_status INT,
  cached BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_usage_created ON api_usage_log(created_at DESC);

-- RLS policies
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_identifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_vehicle_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts_catalog_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_usage_log ENABLE ROW LEVEL SECURITY;

-- Publiek lezen voor voertuigen, matches en cache
CREATE POLICY "vehicles_select_public" ON vehicles FOR SELECT USING (true);
CREATE POLICY "vehicle_identifiers_select_public" ON vehicle_identifiers FOR SELECT USING (true);
CREATE POLICY "api_cache_select_public" ON api_cache FOR SELECT USING (true);
CREATE POLICY "product_vehicle_matches_select_public" ON product_vehicle_matches FOR SELECT USING (true);
CREATE POLICY "parts_catalog_cache_select_public" ON parts_catalog_cache FOR SELECT USING (true);

-- Alleen admins mogen schrijven/bewerken
CREATE POLICY "vehicles_admin_all" ON vehicles FOR ALL USING (is_admin());
CREATE POLICY "vehicle_identifiers_admin_all" ON vehicle_identifiers FOR ALL USING (is_admin());
CREATE POLICY "api_cache_admin_all" ON api_cache FOR ALL USING (is_admin());
CREATE POLICY "product_vehicle_matches_admin_all" ON product_vehicle_matches FOR ALL USING (is_admin());
CREATE POLICY "vehicle_queries_admin_all" ON vehicle_queries FOR ALL USING (is_admin());
CREATE POLICY "parts_catalog_cache_admin_all" ON parts_catalog_cache FOR ALL USING (is_admin());
CREATE POLICY "api_usage_log_admin_all" ON api_usage_log FOR ALL USING (is_admin());

-- Service role mag overal schrijven (voor API routes)
CREATE POLICY "api_usage_log_insert_public" ON api_usage_log FOR INSERT WITH CHECK (true);
CREATE POLICY "vehicle_queries_insert_public" ON vehicle_queries FOR INSERT WITH CHECK (true);

-- Trigger: update updated_at
DROP TRIGGER IF EXISTS update_vehicles_updated_at ON vehicles;
CREATE TRIGGER update_vehicles_updated_at BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_api_cache_updated_at ON api_cache;
CREATE TRIGGER update_api_cache_updated_at BEFORE UPDATE ON api_cache
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_product_vehicle_matches_updated_at ON product_vehicle_matches;
CREATE TRIGGER update_product_vehicle_matches_updated_at BEFORE UPDATE ON product_vehicle_matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
