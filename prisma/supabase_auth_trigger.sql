-- ============================================================================
-- Globalbaba: Supabase Auth -> Prisma public.users / public.buyer_profiles sync
-- Run this in Supabase SQL Editor AFTER running `npx prisma migrate dev`.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name     text;
  v_avatar_url    text;
  v_phone         text;
  v_company_name  text;
  v_raw_btype     text;
  v_business_type public."BusinessType";
  v_email         text;
BEGIN
  v_email := COALESCE(NEW.email, CONCAT(NEW.id::text, '@phone.globalbaba.local'));
  v_full_name := NULLIF(
    TRIM(COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', '')),
    ''
  );
  v_avatar_url := NULLIF(
    TRIM(COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NEW.raw_user_meta_data ->> 'picture', '')),
    ''
  );
  v_phone := NULLIF(
    TRIM(COALESCE(NEW.phone, NEW.raw_user_meta_data ->> 'phone', '')),
    ''
  );
  v_company_name := NULLIF(
    TRIM(COALESCE(NEW.raw_user_meta_data ->> 'company_name', '')),
    ''
  );

  v_raw_btype := UPPER(COALESCE(NEW.raw_user_meta_data ->> 'business_type', 'INDIVIDUAL'));
  v_business_type := CASE
    WHEN v_raw_btype IN ('MANUFACTURER', 'WHOLESALER', 'RETAILER', 'CONTRACTOR', 'INSTITUTION', 'INDIVIDUAL')
      THEN v_raw_btype::public."BusinessType"
    ELSE 'INDIVIDUAL'::public."BusinessType"
  END;

  INSERT INTO public.users (
    id,
    email,
    phone,
    "fullName",
    "avatarUrl",
    "createdAt",
    "updatedAt"
  )
  VALUES (
    NEW.id,
    v_email,
    v_phone,
    v_full_name,
    v_avatar_url,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email       = EXCLUDED.email,
    phone       = COALESCE(EXCLUDED.phone, public.users.phone),
    "fullName"  = COALESCE(EXCLUDED."fullName", public.users."fullName"),
    "avatarUrl" = COALESCE(EXCLUDED."avatarUrl", public.users."avatarUrl"),
    "updatedAt" = NOW();

  INSERT INTO public.buyer_profiles (
    id,
    "userId",
    "companyName",
    "businessType",
    "createdAt",
    "updatedAt"
  )
  VALUES (
    CONCAT('bp_', REPLACE(NEW.id::text, '-', '')),
    NEW.id,
    v_company_name,
    v_business_type,
    NOW(),
    NOW()
  )
  ON CONFLICT ("userId") DO UPDATE SET
    "companyName"  = COALESCE(EXCLUDED."companyName", public.buyer_profiles."companyName"),
    "businessType" = CASE
      WHEN public.buyer_profiles."companyName" IS NULL AND EXCLUDED."companyName" IS NOT NULL
        THEN EXCLUDED."businessType"
      ELSE public.buyer_profiles."businessType"
    END,
    "updatedAt"    = NOW();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- ============================================================================
-- Row Level Security (RLS) & Owner-Scoped Policies
-- Note: Prisma server connections connect as database owner/service role,
-- while RLS prevents unauthorized direct browser/PostgREST access.
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sourcing_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sourcing_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Protect server-only vendor identifiers from direct PostgREST reads
REVOKE SELECT ("internalVendorCode") ON public.rfq_quotes FROM anon, authenticated;

-- users
DROP POLICY IF EXISTS "users_select_own" ON public.users;
CREATE POLICY "users_select_own"
  ON public.users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "users_update_own" ON public.users;
CREATE POLICY "users_update_own"
  ON public.users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- buyer_profiles
DROP POLICY IF EXISTS "buyer_profiles_select_own" ON public.buyer_profiles;
CREATE POLICY "buyer_profiles_select_own"
  ON public.buyer_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = "userId");

DROP POLICY IF EXISTS "buyer_profiles_update_own" ON public.buyer_profiles;
CREATE POLICY "buyer_profiles_update_own"
  ON public.buyer_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = "userId")
  WITH CHECK (auth.uid() = "userId");

-- delivery_addresses
DROP POLICY IF EXISTS "delivery_addresses_all_own" ON public.delivery_addresses;
CREATE POLICY "delivery_addresses_all_own"
  ON public.delivery_addresses FOR ALL
  TO authenticated
  USING (auth.uid() = "userId")
  WITH CHECK (auth.uid() = "userId");

-- rfqs
DROP POLICY IF EXISTS "rfqs_all_own" ON public.rfqs;
CREATE POLICY "rfqs_all_own"
  ON public.rfqs FOR ALL
  TO authenticated
  USING (auth.uid() = "buyerId")
  WITH CHECK (auth.uid() = "buyerId");

-- rfq_quotes (buyer can view quotes on their own RFQs only; internalVendorCode revoked above)
DROP POLICY IF EXISTS "rfq_quotes_select_own_rfq" ON public.rfq_quotes;
CREATE POLICY "rfq_quotes_select_own_rfq"
  ON public.rfq_quotes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.rfqs r
      WHERE r.id = rfq_quotes."rfqId"
        AND r."buyerId" = auth.uid()
    )
  );

-- sourcing_threads
DROP POLICY IF EXISTS "sourcing_threads_select_own" ON public.sourcing_threads;
CREATE POLICY "sourcing_threads_select_own"
  ON public.sourcing_threads FOR SELECT
  TO authenticated
  USING (auth.uid() = "buyerId");

DROP POLICY IF EXISTS "sourcing_threads_insert_own" ON public.sourcing_threads;
CREATE POLICY "sourcing_threads_insert_own"
  ON public.sourcing_threads FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = "buyerId");

-- sourcing_messages
DROP POLICY IF EXISTS "sourcing_messages_select_own_thread" ON public.sourcing_messages;
CREATE POLICY "sourcing_messages_select_own_thread"
  ON public.sourcing_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.sourcing_threads t
      WHERE t.id = sourcing_messages."threadId"
        AND t."buyerId" = auth.uid()
    )
  );

DROP POLICY IF EXISTS "sourcing_messages_insert_own_thread" ON public.sourcing_messages;
CREATE POLICY "sourcing_messages_insert_own_thread"
  ON public.sourcing_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    "senderType" = 'BUYER'
    AND auth.uid() = "senderUserId"
    AND EXISTS (
      SELECT 1
      FROM public.sourcing_threads t
      WHERE t.id = sourcing_messages."threadId"
        AND t."buyerId" = auth.uid()
    )
  );

-- orders
DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
CREATE POLICY "orders_select_own"
  ON public.orders FOR SELECT
  TO authenticated
  USING (auth.uid() = "buyerId");

-- order_items
DROP POLICY IF EXISTS "order_items_select_own_order" ON public.order_items;
CREATE POLICY "order_items_select_own_order"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_items."orderId"
        AND o."buyerId" = auth.uid()
    )
  );

-- cart_items
DROP POLICY IF EXISTS "cart_items_all_own" ON public.cart_items;
CREATE POLICY "cart_items_all_own"
  ON public.cart_items FOR ALL
  TO authenticated
  USING (auth.uid() = "userId")
  WITH CHECK (auth.uid() = "userId");

-- saved_items
DROP POLICY IF EXISTS "saved_items_all_own" ON public.saved_items;
CREATE POLICY "saved_items_all_own"
  ON public.saved_items FOR ALL
  TO authenticated
  USING (auth.uid() = "userId")
  WITH CHECK (auth.uid() = "userId");

-- notifications
DROP POLICY IF EXISTS "notifications_select_update_own" ON public.notifications;
CREATE POLICY "notifications_select_update_own"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = "userId");

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = "userId")
  WITH CHECK (auth.uid() = "userId");
