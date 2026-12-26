-- ==============================================================================
-- The Scent Maverick - Complete Luxury Fragrance E-Commerce Database Schema
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- Safe to run repeatedly on existing projects (uses IF NOT EXISTS & ADD COLUMN IF NOT EXISTS)
-- ==============================================================================

-- 1. PROFILES TABLE (User profiles with role-based access control & personal preferences)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'Admin')),
  phone TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  address TEXT,
  scent_preferences JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pincode TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS scent_preferences JSONB DEFAULT '{}'::jsonb;

-- 2. PRODUCTS TABLE (Vault Fragrance Inventory + Gallery & Multi-Variants)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  house TEXT NOT NULL,
  subtitle TEXT,
  category TEXT DEFAULT 'middle-eastern',
  season TEXT DEFAULT 'winter',
  gender TEXT DEFAULT 'unisex',
  price NUMERIC NOT NULL,
  original_price NUMERIC,
  size TEXT DEFAULT '100ML Extrait',
  notes TEXT[] DEFAULT '{}',
  top_notes TEXT[] DEFAULT '{}',
  heart_notes TEXT[] DEFAULT '{}',
  base_notes TEXT[] DEFAULT '{}',
  longevity TEXT,
  sillage TEXT,
  compliment_score TEXT,
  occasion TEXT,
  concentration TEXT,
  origin TEXT,
  image TEXT NOT NULL,
  gallery JSONB DEFAULT '[]'::jsonb,
  video_url TEXT,
  model_3d_url TEXT,
  variants JSONB DEFAULT '[]'::jsonb,
  badge TEXT,
  rating NUMERIC DEFAULT 5.0,
  reviews_count NUMERIC DEFAULT 0,
  in_stock BOOLEAN DEFAULT TRUE,
  description TEXT,
  batch_code TEXT,
  importer_name TEXT,
  purchase_date TEXT,
  reviews JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS gender TEXT DEFAULT 'unisex';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS gallery JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS model_3d_url TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS batch_code TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS importer_name TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS purchase_date TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS reviews JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS compliment_score TEXT;

-- 3. ORDERS TABLE (Customer Orders, Financials, Payment, Fulfillment, Invoice Snapshot)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  items JSONB NOT NULL,
  total_amount NUMERIC NOT NULL,
  status TEXT DEFAULT 'Processing',
  date TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  customer_note TEXT,
  shipping_address JSONB,
  detailed_items JSONB,
  financials JSONB,
  payment JSONB,
  fulfillment JSONB,
  invoice JSONB,
  timeline JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check
  CHECK (status IN ('Processing', 'Dispatched', 'Delivered', 'Returned', 'RTO', 'Cancelled'));
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS date TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_note TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_address JSONB;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS detailed_items JSONB;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS financials JSONB;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment JSONB;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS fulfillment JSONB;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS invoice JSONB;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS timeline JSONB;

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
  assigned_to TEXT,
  priority TEXT DEFAULT 'Normal',
  internal_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.inquiries ADD COLUMN IF NOT EXISTS assigned_to TEXT;
ALTER TABLE public.inquiries ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'Normal';
ALTER TABLE public.inquiries ADD COLUMN IF NOT EXISTS internal_notes TEXT;

-- 5. CATEGORIES TABLE (Fragrance Collections & Bento Categories)
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  badge TEXT,
  "desc" TEXT,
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

-- 7. STORE SETTINGS TABLE (Global Store Configuration, Legal/GST, Logo, Security Timeout)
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
  legal_entity_name TEXT DEFAULT 'Luxsiva Scentura LLP',
  gstin TEXT DEFAULT '27AAHCL8829M1Z8',
  pan TEXT DEFAULT 'AAHCL8829M',
  hsn_code TEXT DEFAULT '330300',
  registered_address TEXT DEFAULT 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013',
  porter_auto_dispatch BOOLEAN DEFAULT TRUE,
  logo_light_url TEXT DEFAULT '/images/logo.png',
  logo_dark_url TEXT DEFAULT '/images/logo-dark.png',
  admin_session_timeout_minutes NUMERIC DEFAULT 30,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS legal_entity_name TEXT DEFAULT 'Luxsiva Scentura LLP';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS gstin TEXT DEFAULT '27AAHCL8829M1Z8';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS pan TEXT DEFAULT 'AAHCL8829M';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS hsn_code TEXT DEFAULT '330300';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS registered_address TEXT DEFAULT 'Unit 402, Trade Square, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS porter_auto_dispatch BOOLEAN DEFAULT TRUE;
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS logo_light_url TEXT DEFAULT '/images/logo.png';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS logo_dark_url TEXT DEFAULT '/images/logo-dark.png';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS admin_session_timeout_minutes NUMERIC DEFAULT 30;
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS social_instagram TEXT DEFAULT 'https://instagram.com/thescentmaverick';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS social_facebook TEXT DEFAULT '';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS social_youtube TEXT DEFAULT '';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS social_whatsapp TEXT DEFAULT 'https://wa.me/918858984994';
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS social_twitter TEXT DEFAULT '';

-- 8. COUPONS TABLE
CREATE TABLE IF NOT EXISTS public.coupons (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('percentage', 'flat')),
  value NUMERIC NOT NULL,
  min_spend NUMERIC DEFAULT 0,
  max_discount NUMERIC,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  total_usage_limit NUMERIC DEFAULT 100,
  used_count NUMERIC DEFAULT 0,
  per_customer_limit NUMERIC DEFAULT 1,
  first_order_only BOOLEAN DEFAULT FALSE,
  eligible_categories TEXT[] DEFAULT '{"all"}',
  eligible_product_ids TEXT[] DEFAULT '{}',
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS public.customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  addresses JSONB DEFAULT '[]'::jsonb,
  order_count NUMERIC DEFAULT 0,
  total_spend NUMERIC DEFAULT 0,
  net_spend NUMERIC DEFAULT 0,
  joined_date TEXT NOT NULL,
  tier TEXT DEFAULT 'Client' CHECK (tier IN ('VIP Sovereign', 'Collector', 'Client')),
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended')),
  wishlist_ids TEXT[] DEFAULT '{}',
  marketing_opt_in JSONB DEFAULT '{"whatsapp": true, "sms": true, "email": true}'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. RETURNS TABLE
CREATE TABLE IF NOT EXISTS public.returns (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  reason TEXT NOT NULL,
  evidence_photo_url TEXT,
  status TEXT DEFAULT 'Inspection Pending' CHECK (status IN ('Inspection Pending', 'Approved Replacement', 'Approved Refund', 'Rejected')),
  is_quarantined BOOLEAN DEFAULT TRUE,
  created_at_label TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. INVENTORY LEDGER TABLE (Immutable stock movement trail)
CREATE TABLE IF NOT EXISTS public.inventory_ledger (
  id TEXT PRIMARY KEY,
  variant_sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  change_qty NUMERIC NOT NULL,
  resulting_balance NUMERIC NOT NULL,
  reason TEXT NOT NULL,
  order_id TEXT,
  actor TEXT NOT NULL,
  timestamp_label TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. HERO BANNERS TABLE
CREATE TABLE IF NOT EXISTS public.hero_banners (
  id TEXT PRIMARY KEY DEFAULT 'primary_hero',
  badge_text TEXT NOT NULL,
  headline_prefix TEXT NOT NULL,
  headline_highlight TEXT NOT NULL,
  headline_suffix TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  primary_cta_text TEXT NOT NULL,
  primary_cta_link TEXT NOT NULL,
  secondary_cta_text TEXT NOT NULL,
  secondary_cta_link TEXT NOT NULL,
  video_url TEXT,
  desktop_poster_url TEXT,
  mobile_poster_url TEXT,
  featured_brands_text TEXT,
  featured_product_id TEXT,
  spotlight_label TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.hero_banners ADD COLUMN IF NOT EXISTS featured_product_id TEXT;
ALTER TABLE public.hero_banners ADD COLUMN IF NOT EXISTS spotlight_label TEXT;

-- 13. BRAND PARTNERS TABLE
CREATE TABLE IF NOT EXISTS public.brand_partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  origin TEXT NOT NULL,
  specialty TEXT NOT NULL,
  link TEXT NOT NULL,
  tier TEXT DEFAULT 'Middle Eastern',
  logo_url TEXT,
  featured BOOLEAN DEFAULT FALSE,
  show_in_header BOOLEAN DEFAULT TRUE,
  show_in_hero BOOLEAN DEFAULT FALSE,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.brand_partners ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT FALSE;

-- 14. STOCK RESERVATIONS TABLE & ATOMIC CHECKOUT LOCKING
CREATE TABLE IF NOT EXISTS public.stock_reservations (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  variant_sku TEXT NOT NULL,
  qty NUMERIC NOT NULL,
  status TEXT DEFAULT 'committed' CHECK (status IN ('reserved', 'committed', 'released', 'expired')),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '15 minutes'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. HOMEPAGE SECTIONS CMS TABLE (Circular Categories, Kind of Day, Life Stage, Occasion Cards)
CREATE TABLE IF NOT EXISTS public.homepage_sections (
  id TEXT PRIMARY KEY DEFAULT 'default_sections',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. STOREFRONT REELS & VIDEO MANAGER TABLE
CREATE TABLE IF NOT EXISTS public.storefront_reels (
  id TEXT PRIMARY KEY,
  caption TEXT NOT NULL,
  handle TEXT DEFAULT '@thescentmaverick',
  views TEXT DEFAULT '10k',
  video_url TEXT,
  embed_url TEXT,
  thumbnail_url TEXT,
  linked_product_id TEXT,
  linked_sku TEXT,
  display_order INT DEFAULT 1,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. BLOCKED IDENTIFIERS TABLE (User Account, Phone Number & Email Blocklist)
CREATE TABLE IF NOT EXISTS public.blocked_identifiers (
  id TEXT PRIMARY KEY,
  identifier TEXT UNIQUE NOT NULL,
  identifier_type TEXT NOT NULL CHECK (identifier_type IN ('phone', 'email', 'account')),
  customer_name TEXT,
  reason TEXT NOT NULL,
  blocked_date TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. WHOLESALE EXPENSES & P&L LEDGER TABLE
CREATE TABLE IF NOT EXISTS public.wholesale_expenses (
  id TEXT PRIMARY KEY,
  supplier_name TEXT NOT NULL,
  invoice_batch TEXT NOT NULL,
  amount_paid NUMERIC NOT NULL,
  purchase_date TEXT NOT NULL,
  payment_mode TEXT DEFAULT 'Bank Transfer',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Atomic Postgres row-level stock reservation & decrement (prevents overselling last unit)
CREATE OR REPLACE FUNCTION public.reserve_and_decrement_stock(
  p_product_id TEXT,
  p_variant_sku TEXT,
  p_qty NUMERIC,
  p_order_id TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prod RECORD;
  v_variants JSONB;
  v_idx INT;
  v_item JSONB;
  v_avail NUMERIC;
  v_on_hand NUMERIC;
  v_new_balance NUMERIC := 0;
  v_found BOOLEAN := FALSE;
BEGIN
  SELECT id, variants, in_stock INTO v_prod
  FROM public.products
  WHERE id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', true, 'resulting_balance', 0, 'note', 'catalog_fallback');
  END IF;

  IF v_prod.variants IS NULL OR jsonb_array_length(v_prod.variants) = 0 THEN
    IF NOT COALESCE(v_prod.in_stock, true) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'Selected bottle is currently out of stock.');
    END IF;
    INSERT INTO public.stock_reservations (id, order_id, product_id, variant_sku, qty, status)
    VALUES ('res-' || extract(epoch from now())::text || '-' || substr(md5(random()::text), 1, 5), p_order_id, p_product_id, p_variant_sku, p_qty, 'committed');
    RETURN jsonb_build_object('ok', true, 'resulting_balance', 1);
  END IF;

  v_variants := v_prod.variants;
  -- First pass: exact SKU match
  FOR v_idx IN 0 .. jsonb_array_length(v_variants) - 1 LOOP
    v_item := v_variants -> v_idx;
    IF upper(v_item->>'sku') = upper(p_variant_sku) THEN
      v_found := TRUE;
      EXIT;
    END IF;
  END LOOP;

  -- Fallback to first variant only when exact SKU was not found
  IF NOT v_found THEN
    v_idx := 0;
    v_item := v_variants -> 0;
    v_found := TRUE;
  END IF;

  v_on_hand := COALESCE((v_item->>'stock_on_hand')::numeric, 0);
  v_avail := COALESCE((v_item->>'stock_available')::numeric, v_on_hand);
  IF v_avail < p_qty THEN
    RETURN jsonb_build_object('ok', false, 'error', format('Only %s bottle(s) remaining for %s.', v_avail, v_item->>'sku'));
  END IF;
  v_new_balance := GREATEST(0, v_on_hand - p_qty);
  v_item := jsonb_set(v_item, '{stock_on_hand}', to_jsonb(v_new_balance));
  v_item := jsonb_set(v_item, '{stock_available}', to_jsonb(GREATEST(0, v_avail - p_qty)));
  v_variants := jsonb_set(v_variants, ARRAY[v_idx::text], v_item);

  UPDATE public.products
  SET variants = v_variants,
      in_stock = EXISTS (
        SELECT 1 FROM jsonb_array_elements(v_variants) elem
        WHERE COALESCE((elem->>'stock_available')::numeric, 0) > 0
      )
  WHERE id = p_product_id;

  INSERT INTO public.stock_reservations (id, order_id, product_id, variant_sku, qty, status)
  VALUES ('res-' || extract(epoch from now())::text || '-' || substr(md5(random()::text), 1, 5), p_order_id, p_product_id, p_variant_sku, p_qty, 'committed');

  RETURN jsonb_build_object('ok', true, 'resulting_balance', v_new_balance);
END;
$$;

-- 14. POLICY PAGES TABLE
CREATE TABLE IF NOT EXISTS public.policy_pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  last_updated TEXT NOT NULL,
  content TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. BLOG ARTICLES TABLE
CREATE TABLE IF NOT EXISTS public.blog_articles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  tag TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  read_time TEXT NOT NULL,
  date_label TEXT NOT NULL,
  status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft', 'scheduled')),
  scheduled_date TEXT,
  cover_image TEXT,
  excerpt TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- PRODUCTION ROW LEVEL SECURITY (RLS) HELPERS, RPCS & STRICT POLICIES
-- ==============================================================================

-- Admin role checker (checks Supabase Auth metadata OR public.profiles.role)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;
  IF lower(COALESCE(auth.jwt()->'app_metadata'->>'role', '')) = 'admin'
     OR lower(COALESCE(auth.jwt()->'user_metadata'->>'role', '')) = 'admin' THEN
    RETURN TRUE;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND lower(role) = 'admin'
  );
END;
$$;

-- Safe checkout blocklist check without exposing blocked_identifiers/customers tables publicly
CREATE OR REPLACE FUNCTION public.check_checkout_blocked(
  p_phone TEXT,
  p_email TEXT DEFAULT ''
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone TEXT;
  v_email TEXT;
  v_blk RECORD;
  v_cust RECORD;
BEGIN
  v_phone := regexp_replace(COALESCE(p_phone, ''), '\D', '', 'g');
  IF length(v_phone) >= 10 THEN
    v_phone := right(v_phone, 10);
  END IF;
  v_email := lower(trim(COALESCE(p_email, '')));

  SELECT reason INTO v_blk
  FROM public.blocked_identifiers
  WHERE (v_phone <> '' AND right(regexp_replace(identifier, '\D', '', 'g'), 10) = v_phone AND identifier_type = 'phone')
     OR (v_email <> '' AND lower(trim(identifier)) = v_email AND identifier_type IN ('email', 'account'))
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('blocked', true, 'reason', COALESCE(v_blk.reason, 'This phone/email has been restricted from ordering.'));
  END IF;

  SELECT status INTO v_cust
  FROM public.customers
  WHERE status = 'Suspended'
    AND (
      (v_email <> '' AND lower(trim(email)) = v_email)
      OR (v_phone <> '' AND right(regexp_replace(phone, '\D', '', 'g'), 10) = v_phone)
    )
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('blocked', true, 'reason', 'Customer account suspended due to order policy violation.');
  END IF;

  RETURN jsonb_build_object('blocked', false);
END;
$$;

-- Safe coupon usage increment from storefront checkout
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(p_coupon_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.coupons
  SET used_count = COALESCE(used_count, 0) + 1
  WHERE id = p_coupon_id;
END;
$$;

-- Safe storefront customer review submission (appends to products.reviews & recalculates average rating)
CREATE OR REPLACE FUNCTION public.submit_product_review(
  p_product_id TEXT,
  p_author TEXT,
  p_location TEXT,
  p_rating NUMERIC,
  p_comment TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing JSONB;
  v_new_review JSONB;
  v_merged JSONB;
  v_count INTEGER;
  v_avg NUMERIC;
  v_clean_rating NUMERIC;
BEGIN
  IF p_product_id IS NULL OR trim(p_product_id) = '' THEN
    RAISE EXCEPTION 'Product ID is required';
  END IF;
  IF p_author IS NULL OR trim(p_author) = '' THEN
    RAISE EXCEPTION 'Reviewer name is required';
  END IF;
  IF p_comment IS NULL OR trim(p_comment) = '' THEN
    RAISE EXCEPTION 'Review comment is required';
  END IF;

  v_clean_rating := LEAST(5, GREATEST(1, ROUND(COALESCE(p_rating, 5))));

  SELECT COALESCE(reviews, '[]'::jsonb)
  INTO v_existing
  FROM public.products
  WHERE id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found in catalog';
  END IF;

  v_new_review := jsonb_build_object(
    'id', 'rev-' || extract(epoch from now())::bigint::text,
    'author', trim(p_author),
    'location', COALESCE(NULLIF(trim(p_location), ''), 'India'),
    'rating', v_clean_rating,
    'date', to_char(now() AT TIME ZONE 'Asia/Kolkata', 'DD Mon YYYY'),
    'comment', trim(p_comment),
    'verified', true
  );

  v_merged := jsonb_build_array(v_new_review) || v_existing;
  v_count := jsonb_array_length(v_merged);

  SELECT COALESCE(ROUND(AVG((elem->>'rating')::numeric), 1), v_clean_rating)
  INTO v_avg
  FROM jsonb_array_elements(v_merged) AS elem;

  UPDATE public.products
  SET
    reviews = v_merged,
    reviews_count = v_count,
    rating = v_avg
  WHERE id = p_product_id;

  RETURN jsonb_build_object(
    'ok', true,
    'reviews', v_merged,
    'reviews_count', v_count,
    'rating', v_avg
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_product_review(TEXT, TEXT, TEXT, NUMERIC, TEXT) TO anon, authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storefront_reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_identifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wholesale_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_articles ENABLE ROW LEVEL SECURITY;

-- Drop legacy wide-open policies if upgrading from evaluation schema
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'profiles', 'products', 'orders', 'inquiries', 'categories', 'notes',
      'store_settings', 'coupons', 'customers', 'returns', 'inventory_ledger',
      'hero_banners', 'brand_partners', 'stock_reservations', 'homepage_sections',
      'storefront_reels', 'blocked_identifiers', 'wholesale_expenses', 'policy_pages', 'blog_articles'
    ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'Allow full access on ' || tbl, tbl);
  END LOOP;
END $$;

-- 1) Public-read / Admin-write Catalog & CMS tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'products', 'categories', 'notes', 'store_settings', 'coupons',
      'hero_banners', 'brand_partners', 'homepage_sections',
      'storefront_reels', 'policy_pages', 'blog_articles'
    ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'Public read ' || tbl, tbl);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT USING (true)', 'Public read ' || tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'Admin write ' || tbl, tbl);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', 'Admin write ' || tbl, tbl);
  END LOOP;
END $$;

-- 2) Profiles (own read/insert, admins full access)
DROP POLICY IF EXISTS "Profiles own or admin" ON public.profiles;
CREATE POLICY "Profiles own or admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Profiles self insert customer" ON public.profiles;
CREATE POLICY "Profiles self insert customer" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id AND (role = 'customer' OR public.is_admin()));

DROP POLICY IF EXISTS "Profiles self update" ON public.profiles;
CREATE POLICY "Profiles self update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND (role = 'customer' OR public.is_admin()));

DROP POLICY IF EXISTS "Profiles admin manage" ON public.profiles;
CREATE POLICY "Profiles admin manage" ON public.profiles
  FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 3) Orders (Checkout insert allowed; only Admins or order owner read; only Admins mutate/delete)
DROP POLICY IF EXISTS "Orders checkout insert" ON public.orders;
CREATE POLICY "Orders checkout insert" ON public.orders
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Orders admin or owner read" ON public.orders;
CREATE POLICY "Orders admin or owner read" ON public.orders
  FOR SELECT USING (
    public.is_admin()
    OR (auth.uid() IS NOT NULL AND lower(email) = lower(COALESCE(auth.jwt()->>'email', '')))
  );

DROP POLICY IF EXISTS "Orders admin update delete" ON public.orders;
CREATE POLICY "Orders admin update delete" ON public.orders
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Orders admin delete" ON public.orders;
CREATE POLICY "Orders admin delete" ON public.orders
  FOR DELETE TO authenticated USING (public.is_admin());

-- 4) Customers (Checkout upsert / owner read / Admin full control)
DROP POLICY IF EXISTS "Customers checkout insert" ON public.customers;
CREATE POLICY "Customers checkout insert" ON public.customers
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Customers owner or admin select" ON public.customers;
CREATE POLICY "Customers owner or admin select" ON public.customers
  FOR SELECT USING (
    public.is_admin()
    OR (auth.uid() IS NOT NULL AND lower(email) = lower(COALESCE(auth.jwt()->>'email', '')))
  );

DROP POLICY IF EXISTS "Customers owner update" ON public.customers;
CREATE POLICY "Customers owner update" ON public.customers
  FOR UPDATE TO authenticated
  USING (lower(email) = lower(COALESCE(auth.jwt()->>'email', '')))
  WITH CHECK (lower(email) = lower(COALESCE(auth.jwt()->>'email', '')));

DROP POLICY IF EXISTS "Customers admin manage" ON public.customers;
CREATE POLICY "Customers admin manage" ON public.customers
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Customers admin delete" ON public.customers;
CREATE POLICY "Customers admin delete" ON public.customers
  FOR DELETE TO authenticated USING (public.is_admin());

-- 5) Inquiries (Contact/Newsletter public submit; Admin-only read/update/delete)
DROP POLICY IF EXISTS "Inquiries public insert" ON public.inquiries;
CREATE POLICY "Inquiries public insert" ON public.inquiries
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Inquiries admin manage" ON public.inquiries;
CREATE POLICY "Inquiries admin manage" ON public.inquiries
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 6) Strictly Admin-Only Operations & Financial Tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'returns', 'inventory_ledger', 'stock_reservations',
      'blocked_identifiers', 'wholesale_expenses'
    ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'Admin only ' || tbl, tbl);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', 'Admin only ' || tbl, tbl);
  END LOOP;
END $$;

-- ==============================================================================
-- INITIAL STORE SETTINGS SEED
-- ==============================================================================
INSERT INTO public.store_settings (id, concierge_hotline, concierge_email, announcement_bar_text, free_shipping_threshold, standard_shipping_fee, currency_symbol, dispatch_sla, maintenance_mode)
VALUES ('store_config', '+91 8858984994', 'concierge@thescentmaverick.com', 'Zero decants · Zero clones · Sealed collector edition bottles only', 0, 0, '₹', 'Within 24-48 Hours via Bluedart Express Air / Porter Local', FALSE)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- SUPABASE CLOUD STORAGE BUCKET FOR PRODUCT, CATEGORY & NOTE MEDIA
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('store-media', 'store-media', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public read store-media" ON storage.objects;
  CREATE POLICY "Public read store-media" ON storage.objects FOR SELECT USING (bucket_id = 'store-media');

  DROP POLICY IF EXISTS "Allow upload store-media" ON storage.objects;
  CREATE POLICY "Allow upload store-media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'store-media' AND public.is_admin());

  DROP POLICY IF EXISTS "Allow update store-media" ON storage.objects;
  CREATE POLICY "Allow update store-media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'store-media' AND public.is_admin());
END $$;
