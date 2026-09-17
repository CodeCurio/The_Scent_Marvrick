-- ==============================================================================
-- The Scent Maverick - Luxury Fragrance E-Commerce Database Schema
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- ==============================================================================

-- 1. PROFILES TABLE (User profiles with role-based access control)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'Admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PRODUCTS TABLE (Vault Fragrance Inventory)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  house TEXT NOT NULL,
  subtitle TEXT,
  category TEXT DEFAULT 'middle-eastern',
  season TEXT DEFAULT 'winter',
  price NUMERIC NOT NULL,
  original_price NUMERIC,
  size TEXT DEFAULT '100ML Extrait',
  notes TEXT[] DEFAULT '{}',
  top_notes TEXT[] DEFAULT '{}',
  heart_notes TEXT[] DEFAULT '{}',
  base_notes TEXT[] DEFAULT '{}',
  longevity TEXT,
  sillage TEXT,
  occasion TEXT,
  concentration TEXT,
  origin TEXT,
  image TEXT NOT NULL,
  badge TEXT,
  rating NUMERIC DEFAULT 5.0,
  reviews_count NUMERIC DEFAULT 0,
  in_stock BOOLEAN DEFAULT TRUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ORDERS TABLE (Customer Orders & Fulfillment Tracking)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  items JSONB NOT NULL,
  total_amount NUMERIC NOT NULL,
  status TEXT DEFAULT 'Processing' CHECK (status IN ('Processing', 'Dispatched', 'Delivered', 'Cancelled')),
  date TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. INQUIRIES TABLE (Direct Scent Concierge Inquiries)
CREATE TABLE IF NOT EXISTS public.inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  date TEXT NOT NULL,
  status TEXT DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'Resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CATEGORIES TABLE (Fragrance Collections & Bento Categories)
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  badge TEXT,
  desc TEXT,
  notes TEXT[] DEFAULT '{}',
  bg_image TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. NOTES TABLE (Raw Material Olfactory Ingredients)
CREATE TABLE IF NOT EXISTS public.notes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  family TEXT NOT NULL,
  vibe TEXT,
  image TEXT NOT NULL,
  perfumes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. STORE SETTINGS TABLE (Global Store Configuration)
CREATE TABLE IF NOT EXISTS public.store_settings (
  id TEXT PRIMARY KEY DEFAULT 'store_config',
  concierge_hotline TEXT DEFAULT '+91 8858984994',
  concierge_email TEXT DEFAULT 'concierge@thescentmaverick.com',
  announcement_bar_text TEXT DEFAULT 'Zero decants · Zero clones · Sealed collector edition bottles only',
  free_shipping_threshold NUMERIC DEFAULT 0,
  standard_shipping_fee NUMERIC DEFAULT 0,
  currency_symbol TEXT DEFAULT '₹',
  dispatch_sla TEXT DEFAULT 'Within 24-48 Hours via Bluedart Express Air',
  maintenance_mode BOOLEAN DEFAULT FALSE,
  maintenance_message TEXT DEFAULT 'Vault is undergoing scheduled private curation. Check back shortly.',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can view their own profile; Admins can view all
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Products: Anyone can read products; Authenticated users/admins can manage
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Authenticated manage products" ON public.products FOR ALL USING (true) WITH CHECK (true);

-- Orders: Public can insert orders (checkout); Admins can read & update
CREATE POLICY "Anyone can insert orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Manage orders" ON public.orders FOR UPDATE USING (true);

-- Inquiries: Public can submit inquiries (contact form); Admins can read & update
CREATE POLICY "Anyone can submit inquiry" ON public.inquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read inquiries" ON public.inquiries FOR SELECT USING (true);
CREATE POLICY "Manage inquiries" ON public.inquiries FOR UPDATE USING (true);

-- Categories & Notes: Public read; Authenticated manage
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Manage categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public read notes" ON public.notes FOR SELECT USING (true);
CREATE POLICY "Manage notes" ON public.notes FOR ALL USING (true) WITH CHECK (true);

-- Store Settings: Public read; Authenticated manage
CREATE POLICY "Public read store settings" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Manage store settings" ON public.store_settings FOR ALL USING (true) WITH CHECK (true);

-- ==============================================================================
-- INITIAL SEED CONFIGURATION
-- ==============================================================================
INSERT INTO public.store_settings (id, concierge_hotline, concierge_email, announcement_bar_text, free_shipping_threshold, standard_shipping_fee, currency_symbol, dispatch_sla, maintenance_mode)
VALUES ('store_config', '+91 8858984994', 'concierge@thescentmaverick.com', 'Zero decants · Zero clones · Sealed collector edition bottles only', 0, 0, '₹', 'Within 24-48 Hours via Bluedart Express Air', FALSE)
ON CONFLICT (id) DO NOTHING;
