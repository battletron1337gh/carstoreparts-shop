-- Add image support to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Create storage bucket for product images (idempotent via SQL is not directly possible; use Supabase dashboard or storage API)
-- This migration only adds the database column. Run the following in Supabase SQL editor if needed:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

-- Note: Storage policies should be configured in Supabase dashboard:
-- 1. Enable public access to bucket
-- 2. Add policy: Allow public read of product-images bucket objects
-- 3. Add policy: Allow authenticated users with admin role to upload/update/delete objects
