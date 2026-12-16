-- Enable RLS on all core tables if not already enabled
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_compatibilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_oem_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_article_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Drop existing restrictive policies to avoid duplicates
DROP POLICY IF EXISTS "Allow public read products" ON products;
DROP POLICY IF EXISTS "Allow authenticated manage products" ON products;
DROP POLICY IF EXISTS "Allow public read categories" ON categories;
DROP POLICY IF EXISTS "Allow authenticated manage categories" ON categories;
DROP POLICY IF EXISTS "Allow public read compatibilities" ON product_compatibilities;
DROP POLICY IF EXISTS "Allow authenticated manage compatibilities" ON product_compatibilities;
DROP POLICY IF EXISTS "Allow public read oem_numbers" ON product_oem_numbers;
DROP POLICY IF EXISTS "Allow authenticated manage oem_numbers" ON product_oem_numbers;
DROP POLICY IF EXISTS "Allow public read article_numbers" ON product_article_numbers;
DROP POLICY IF EXISTS "Allow authenticated manage article_numbers" ON product_article_numbers;
DROP POLICY IF EXISTS "Allow authenticated manage orders" ON orders;
DROP POLICY IF EXISTS "Allow authenticated manage order_items" ON order_items;

-- Public read access for shop functionality
CREATE POLICY "Allow public read products"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Allow public read categories"
  ON categories FOR SELECT
  USING (true);

CREATE POLICY "Allow public read compatibilities"
  ON product_compatibilities FOR SELECT
  USING (true);

CREATE POLICY "Allow public read oem_numbers"
  ON product_oem_numbers FOR SELECT
  USING (true);

CREATE POLICY "Allow public read article_numbers"
  ON product_article_numbers FOR SELECT
  USING (true);

-- Authenticated users (admin) can manage everything
CREATE POLICY "Allow authenticated manage products"
  ON products FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated manage compatibilities"
  ON product_compatibilities FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated manage oem_numbers"
  ON product_oem_numbers FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated manage article_numbers"
  ON product_article_numbers FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated manage orders"
  ON orders FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated manage order_items"
  ON order_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
