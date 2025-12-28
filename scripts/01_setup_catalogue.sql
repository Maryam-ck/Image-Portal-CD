-- Updated schema for multi-user access and ImageKit integration
-- DROP TABLE IF EXISTS products; -- Uncomment if you want to reset

-- 1. Create Profiles table for manual user management (The Kill Switch)
CREATE TABLE IF NOT EXISTS portal_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL, -- Stored as simple string per user requirement for shared usage
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Update Products table for your CSV structure
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  supp_code TEXT,
  item_code TEXT,
  code_cm TEXT UNIQUE NOT NULL, -- This is your folder name in ImageKit
  description TEXT,
  name_description TEXT, -- Name / Description column
  category TEXT,
  subcategory TEXT,
  unit_barcode TEXT,
  outer_box_barcode TEXT,
  rrp_inc_vat DECIMAL(10,2),
  -- We don't store URLs, we construct them from code_cm
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE portal_users ENABLE ROW LEVEL SECURITY;

-- 4. Policies
-- Only authenticated portal users can read products
CREATE POLICY "Portal users can view products" ON products
  FOR SELECT USING (true); -- We will gate this via the middleware/app layer

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_products_code_cm ON products(code_cm);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_search ON products USING gin (to_tsvector('english', name_description || ' ' || code_cm));
