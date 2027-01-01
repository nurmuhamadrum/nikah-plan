-- ============================================================================
-- NikahPlan - Migration 001: Initial Database Schema
-- Compatible with PostgreSQL 15+ / Supabase
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM TYPES
DO $$ BEGIN
    CREATE TYPE public.plan_type AS ENUM ('WEDDING_ONLY', 'COMPLETE_PASS');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.payment_status AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.workspace_role AS ENUM ('OWNER', 'PARTNER');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.funding_source AS ENUM ('JOINT', 'GROOM_FAMILY', 'BRIDE_FAMILY', 'ANGPAO');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.budget_phase AS ENUM ('WEDDING', 'HONEYMOON_PRE', 'HONEYMOON_ONTRIP');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. WORKSPACES (Shared Space untuk Pasangan)
-- Dibuat sebelum foreign key di profiles agar dapat direferensikan dengan bersih
CREATE TABLE IF NOT EXISTS public.workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    couple_title TEXT NOT NULL,
    wedding_date DATE,
    guest_estimate INTEGER DEFAULT 300 CHECK (guest_estimate >= 0),
    wedding_budget_target NUMERIC(15, 2) DEFAULT 0 CHECK (wedding_budget_target >= 0),
    honeymoon_destination TEXT,
    honeymoon_start_date DATE,
    honeymoon_end_date DATE,
    honeymoon_currency VARCHAR(5) DEFAULT 'IDR' NOT NULL,
    honeymoon_exchange_rate NUMERIC(12, 4) DEFAULT 1.0000 NOT NULL CHECK (honeymoon_exchange_rate > 0),
    honeymoon_budget_target NUMERIC(15, 2) DEFAULT 0 CHECK (honeymoon_budget_target >= 0),
    plan public.plan_type NOT NULL,
    invite_code VARCHAR(12) UNIQUE NOT NULL,
    onboarding_completed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. USERS PROFILE (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    avatar_url TEXT,
    has_paid BOOLEAN DEFAULT FALSE NOT NULL,
    active_workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. PAYMENT TRANSACTIONS (In-App Payment Gateway Records)
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    order_id TEXT UNIQUE NOT NULL,
    plan public.plan_type NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    promo_code TEXT,
    status public.payment_status DEFAULT 'PENDING' NOT NULL,
    payment_method TEXT,
    snap_token TEXT,
    paid_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. WORKSPACE MEMBERS (Maksimal 2 user per workspace: Owner & Partner)
CREATE TABLE IF NOT EXISTS public.workspace_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role public.workspace_role NOT NULL,
    joined_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(workspace_id, user_id)
);

-- 7. BUDGET CATEGORIES
CREATE TABLE IF NOT EXISTS public.budget_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    phase public.budget_phase NOT NULL,
    name TEXT NOT NULL,
    icon TEXT,
    allocated_amount NUMERIC(15, 2) DEFAULT 0 CHECK (allocated_amount >= 0),
    sort_order INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 8. BUDGET ITEMS / VENDORS
CREATE TABLE IF NOT EXISTS public.budget_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES public.budget_categories(id) ON DELETE CASCADE,
    phase public.budget_phase NOT NULL,
    title TEXT NOT NULL,
    vendor_contact TEXT,
    notes TEXT,
    estimated_cost NUMERIC(15, 2) DEFAULT 0 CHECK (estimated_cost >= 0),
    deal_cost NUMERIC(15, 2) DEFAULT 0 CHECK (deal_cost >= 0),
    currency VARCHAR(5) DEFAULT 'IDR' NOT NULL,
    foreign_amount NUMERIC(15, 2),
    is_booked BOOLEAN DEFAULT FALSE NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 9. PAYMENT SCHEDULES & TERMIN (Cicilan DP, Termin, Pelunasan)
CREATE TABLE IF NOT EXISTS public.item_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.budget_items(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    amount NUMERIC(15, 2) NOT NULL CHECK (amount >= 0),
    funding public.funding_source DEFAULT 'JOINT' NOT NULL,
    due_date DATE,
    is_paid BOOLEAN DEFAULT FALSE NOT NULL,
    paid_date DATE,
    receipt_url TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 10. ANGPAO & GIFT TRACKER (Jembatan Wedding ke Honeymoon)
CREATE TABLE IF NOT EXISTS public.wedding_gifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    sender_name TEXT NOT NULL,
    gift_type VARCHAR(20) DEFAULT 'CASH' NOT NULL CHECK (gift_type IN ('CASH', 'TRANSFER', 'PHYSICAL')),
    amount NUMERIC(15, 2) DEFAULT 0 CHECK (amount >= 0),
    allocated_to VARCHAR(20) DEFAULT 'UNALLOCATED' NOT NULL CHECK (allocated_to IN ('UNALLOCATED', 'WEDDING_COVER', 'HONEYMOON_FUND')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 11. HONEYMOON PRE-TRIP CHECKLIST (PRD Section 4.4)
CREATE TABLE IF NOT EXISTS public.honeymoon_checklists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category VARCHAR(30) DEFAULT 'DOCUMENT' NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    linked_item_id UUID REFERENCES public.budget_items(id) ON DELETE SET NULL,
    sort_order INTEGER DEFAULT 0 NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- INDEXES FOR QUERY PERFORMANCE
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_active_workspace ON public.profiles(active_workspace_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_order_id ON public.subscriptions(order_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_invite_code ON public.workspaces(invite_code);
CREATE INDEX IF NOT EXISTS idx_workspace_members_workspace_id ON public.workspace_members(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_members_user_id ON public.workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_categories_workspace_phase ON public.budget_categories(workspace_id, phase);
CREATE INDEX IF NOT EXISTS idx_budget_items_workspace_category ON public.budget_items(workspace_id, category_id);
CREATE INDEX IF NOT EXISTS idx_item_payments_workspace_item ON public.item_payments(workspace_id, item_id);
CREATE INDEX IF NOT EXISTS idx_item_payments_due_date ON public.item_payments(workspace_id, is_paid, due_date);
CREATE INDEX IF NOT EXISTS idx_wedding_gifts_workspace ON public.wedding_gifts(workspace_id);
CREATE INDEX IF NOT EXISTS idx_honeymoon_checklists_workspace ON public.honeymoon_checklists(workspace_id);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- A. Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_workspaces_updated_at ON public.workspaces;
CREATE TRIGGER trg_workspaces_updated_at
    BEFORE UPDATE ON public.workspaces
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_budget_items_updated_at ON public.budget_items;
CREATE TRIGGER trg_budget_items_updated_at
    BEFORE UPDATE ON public.budget_items
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_item_payments_updated_at ON public.item_payments;
CREATE TRIGGER trg_item_payments_updated_at
    BEFORE UPDATE ON public.item_payments
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_honeymoon_checklists_updated_at ON public.honeymoon_checklists;
CREATE TRIGGER trg_honeymoon_checklists_updated_at
    BEFORE UPDATE ON public.honeymoon_checklists
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- B. Auto-create profile when a new Supabase Auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    derived_name TEXT;
BEGIN
    derived_name := COALESCE(
        NEW.raw_user_meta_data ->> 'full_name',
        NEW.raw_user_meta_data ->> 'name',
        split_part(COALESCE(NEW.email, 'Pengguna'), '@', 1)
    );

    INSERT INTO public.profiles (id, full_name, email, avatar_url, has_paid)
    VALUES (
        NEW.id,
        derived_name,
        COALESCE(NEW.email, ''),
        NEW.raw_user_meta_data ->> 'avatar_url',
        FALSE
    )
    ON CONFLICT (id) DO UPDATE
    SET
        email = EXCLUDED.email,
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = NOW();

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- C. Enforce maximum 2 members per workspace (1 Owner + 1 Partner)
CREATE OR REPLACE FUNCTION public.enforce_max_workspace_members()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    member_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO member_count
    FROM public.workspace_members
    WHERE workspace_id = NEW.workspace_id;

    IF member_count >= 2 THEN
        RAISE EXCEPTION 'Workspace sudah penuh (maksimal 2 anggota: Owner & Partner).'
            USING ERRCODE = 'check_violation';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_max_workspace_members ON public.workspace_members;
CREATE TRIGGER trg_enforce_max_workspace_members
    BEFORE INSERT ON public.workspace_members
    FOR EACH ROW EXECUTE FUNCTION public.enforce_max_workspace_members();

-- D. Enable Realtime for collaborative sync between Owner & Partner
ALTER PUBLICATION supabase_realtime ADD TABLE public.workspaces;
ALTER PUBLICATION supabase_realtime ADD TABLE public.budget_categories;
ALTER PUBLICATION supabase_realtime ADD TABLE public.budget_items;
ALTER PUBLICATION supabase_realtime ADD TABLE public.item_payments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.wedding_gifts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.honeymoon_checklists;


-- ============================================================================
-- END OF MIGRATION 001 / START OF MIGRATION 002
-- ============================================================================


-- ============================================================================
-- NikahPlan - Migration 002: Row-Level Security (RLS) Policies & Storage Rules
-- Prinsip: Setiap data hanya bisa diakses oleh anggota workspace_id yang sah.
-- ============================================================================

-- 1. SECURITY DEFINER HELPER FUNCTIONS (Menghindari infinite recursion RLS)
CREATE OR REPLACE FUNCTION public.is_workspace_member(target_workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_members wm
        WHERE wm.workspace_id = target_workspace_id
          AND wm.user_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.is_workspace_owner(target_workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_members wm
        WHERE wm.workspace_id = target_workspace_id
          AND wm.user_id = auth.uid()
          AND wm.role = 'OWNER'
    );
$$;

CREATE OR REPLACE FUNCTION public.shares_workspace_with(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_members wm1
        JOIN public.workspace_members wm2
          ON wm1.workspace_id = wm2.workspace_id
        WHERE wm1.user_id = auth.uid()
          AND wm2.user_id = target_user_id
    );
$$;

-- 2. ENABLE ROW LEVEL SECURITY ON ALL PUBLIC TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.honeymoon_checklists ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 3. POLICIES: profiles
-- ============================================================================
-- User dapat melihat profilnya sendiri dan profil pasangannya dalam workspace yang sama
DROP POLICY IF EXISTS "profiles_select_self_or_partner" ON public.profiles;
CREATE POLICY "profiles_select_self_or_partner"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (
        id = auth.uid()
        OR public.shares_workspace_with(id)
    );

-- User hanya dapat memperbarui nama/avatar miliknya sendiri (bukan memalsukan has_paid)
DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (
        id = auth.uid()
        AND has_paid = (SELECT p.has_paid FROM public.profiles p WHERE p.id = auth.uid())
    );

-- ============================================================================
-- 4. POLICIES: subscriptions
-- ============================================================================
-- User hanya bisa melihat riwayat transaksinya sendiri.
-- Insert/Update transaksi dilakukan via server API (service_role) agar aman dari manipulasi klien.
DROP POLICY IF EXISTS "subscriptions_select_own" ON public.subscriptions;
CREATE POLICY "subscriptions_select_own"
    ON public.subscriptions FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- ============================================================================
-- 5. POLICIES: workspaces
-- ============================================================================
-- Hanya anggota sah (Owner / Partner) yang bisa membaca dan mengubah workspace
DROP POLICY IF EXISTS "workspaces_select_member" ON public.workspaces;
CREATE POLICY "workspaces_select_member"
    ON public.workspaces FOR SELECT
    TO authenticated
    USING (public.is_workspace_member(id));

DROP POLICY IF EXISTS "workspaces_update_member" ON public.workspaces;
CREATE POLICY "workspaces_update_member"
    ON public.workspaces FOR UPDATE
    TO authenticated
    USING (public.is_workspace_member(id))
    WITH CHECK (public.is_workspace_member(id));

DROP POLICY IF EXISTS "workspaces_delete_owner_only" ON public.workspaces;
CREATE POLICY "workspaces_delete_owner_only"
    ON public.workspaces FOR DELETE
    TO authenticated
    USING (public.is_workspace_owner(id));

-- ============================================================================
-- 6. POLICIES: workspace_members
-- ============================================================================
-- Anggota bisa melihat daftar anggota di workspace-nya sendiri
DROP POLICY IF EXISTS "workspace_members_select_member" ON public.workspace_members;
CREATE POLICY "workspace_members_select_member"
    ON public.workspace_members FOR SELECT
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

-- Hanya Owner yang dapat mencabut anggota Partner (jika diperlukan)
DROP POLICY IF EXISTS "workspace_members_delete_owner" ON public.workspace_members;
CREATE POLICY "workspace_members_delete_owner"
    ON public.workspace_members FOR DELETE
    TO authenticated
    USING (
        public.is_workspace_owner(workspace_id)
        AND role = 'PARTNER'
    );

-- ============================================================================
-- 7. POLICIES: budget_categories
-- ============================================================================
DROP POLICY IF EXISTS "budget_categories_select_member" ON public.budget_categories;
CREATE POLICY "budget_categories_select_member"
    ON public.budget_categories FOR SELECT
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "budget_categories_insert_member" ON public.budget_categories;
CREATE POLICY "budget_categories_insert_member"
    ON public.budget_categories FOR INSERT
    TO authenticated
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "budget_categories_update_member" ON public.budget_categories;
CREATE POLICY "budget_categories_update_member"
    ON public.budget_categories FOR UPDATE
    TO authenticated
    USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "budget_categories_delete_member" ON public.budget_categories;
CREATE POLICY "budget_categories_delete_member"
    ON public.budget_categories FOR DELETE
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

-- ============================================================================
-- 8. POLICIES: budget_items
-- ============================================================================
DROP POLICY IF EXISTS "budget_items_select_member" ON public.budget_items;
CREATE POLICY "budget_items_select_member"
    ON public.budget_items FOR SELECT
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "budget_items_insert_member" ON public.budget_items;
CREATE POLICY "budget_items_insert_member"
    ON public.budget_items FOR INSERT
    TO authenticated
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "budget_items_update_member" ON public.budget_items;
CREATE POLICY "budget_items_update_member"
    ON public.budget_items FOR UPDATE
    TO authenticated
    USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "budget_items_delete_member" ON public.budget_items;
CREATE POLICY "budget_items_delete_member"
    ON public.budget_items FOR DELETE
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

-- ============================================================================
-- 9. POLICIES: item_payments
-- ============================================================================
DROP POLICY IF EXISTS "item_payments_select_member" ON public.item_payments;
CREATE POLICY "item_payments_select_member"
    ON public.item_payments FOR SELECT
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "item_payments_insert_member" ON public.item_payments;
CREATE POLICY "item_payments_insert_member"
    ON public.item_payments FOR INSERT
    TO authenticated
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "item_payments_update_member" ON public.item_payments;
CREATE POLICY "item_payments_update_member"
    ON public.item_payments FOR UPDATE
    TO authenticated
    USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "item_payments_delete_member" ON public.item_payments;
CREATE POLICY "item_payments_delete_member"
    ON public.item_payments FOR DELETE
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

-- ============================================================================
-- 10. POLICIES: wedding_gifts
-- ============================================================================
DROP POLICY IF EXISTS "wedding_gifts_select_member" ON public.wedding_gifts;
CREATE POLICY "wedding_gifts_select_member"
    ON public.wedding_gifts FOR SELECT
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_gifts_insert_member" ON public.wedding_gifts;
CREATE POLICY "wedding_gifts_insert_member"
    ON public.wedding_gifts FOR INSERT
    TO authenticated
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_gifts_update_member" ON public.wedding_gifts;
CREATE POLICY "wedding_gifts_update_member"
    ON public.wedding_gifts FOR UPDATE
    TO authenticated
    USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_gifts_delete_member" ON public.wedding_gifts;
CREATE POLICY "wedding_gifts_delete_member"
    ON public.wedding_gifts FOR DELETE
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

-- ============================================================================
-- 11. POLICIES: honeymoon_checklists
-- ============================================================================
DROP POLICY IF EXISTS "honeymoon_checklists_select_member" ON public.honeymoon_checklists;
CREATE POLICY "honeymoon_checklists_select_member"
    ON public.honeymoon_checklists FOR SELECT
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "honeymoon_checklists_insert_member" ON public.honeymoon_checklists;
CREATE POLICY "honeymoon_checklists_insert_member"
    ON public.honeymoon_checklists FOR INSERT
    TO authenticated
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "honeymoon_checklists_update_member" ON public.honeymoon_checklists;
CREATE POLICY "honeymoon_checklists_update_member"
    ON public.honeymoon_checklists FOR UPDATE
    TO authenticated
    USING (public.is_workspace_member(workspace_id))
    WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "honeymoon_checklists_delete_member" ON public.honeymoon_checklists;
CREATE POLICY "honeymoon_checklists_delete_member"
    ON public.honeymoon_checklists FOR DELETE
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

-- ============================================================================
-- 12. SUPABASE STORAGE BUCKET & RLS: receipts (Bukti Pembayaran Vendor)
-- Format path file: <workspace_id>/<payment_id>-<timestamp>.webp
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'receipts',
    'receipts',
    FALSE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "receipts_select_workspace_member" ON storage.objects;
CREATE POLICY "receipts_select_workspace_member"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'receipts'
        AND public.is_workspace_member(((storage.foldername(name))[1])::UUID)
    );

DROP POLICY IF EXISTS "receipts_insert_workspace_member" ON storage.objects;
CREATE POLICY "receipts_insert_workspace_member"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'receipts'
        AND public.is_workspace_member(((storage.foldername(name))[1])::UUID)
    );

DROP POLICY IF EXISTS "receipts_delete_workspace_member" ON storage.objects;
CREATE POLICY "receipts_delete_workspace_member"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'receipts'
        AND public.is_workspace_member(((storage.foldername(name))[1])::UUID)
    );


-- ============================================================================
-- END OF MIGRATION 002 / START OF MIGRATION 003
-- ============================================================================


-- ============================================================================
-- NikahPlan - Migration 003: Admin CMS, Dynamic Pricing, Promo Codes & Web Push
-- ============================================================================

-- 1. TAMBAH KOLOM is_admin PADA profiles & PERKETAT RLS UPDATE
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE NOT NULL;

DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (
        id = auth.uid()
        AND has_paid = (SELECT p.has_paid FROM public.profiles p WHERE p.id = auth.uid())
        AND is_admin = (SELECT p.is_admin FROM public.profiles p WHERE p.id = auth.uid())
    );

-- 2. TABEL PRICING PLANS (Dikelola oleh Admin di /admin)
CREATE TABLE IF NOT EXISTS public.pricing_plans (
    id public.plan_type PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 10000),
    original_price NUMERIC(12, 2) NOT NULL CHECK (original_price >= 0),
    badge TEXT,
    recommended BOOLEAN DEFAULT FALSE NOT NULL,
    features JSONB DEFAULT '[]'::jsonb NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

DROP TRIGGER IF EXISTS trg_pricing_plans_updated_at ON public.pricing_plans;
CREATE TRIGGER trg_pricing_plans_updated_at
    BEFORE UPDATE ON public.pricing_plans
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.pricing_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pricing_plans_public_read" ON public.pricing_plans;
CREATE POLICY "pricing_plans_public_read"
    ON public.pricing_plans FOR SELECT
    TO anon, authenticated
    USING (TRUE);

-- Seed default pricing plans
INSERT INTO public.pricing_plans (id, name, tagline, price, original_price, badge, recommended, features, is_active)
VALUES
(
    'WEDDING_ONLY',
    'Wedding Only Pass',
    'Fokus rapi mengatur anggaran & vendor hingga hari H.',
    99000,
    149000,
    NULL,
    FALSE,
    '[
      {"label": "Akses seumur hidup (1x bayar untuk 2 akun pasangan)", "included": true},
      {"label": "Smart Wedding Budget Allocator & Split Funding", "included": true},
      {"label": "Pelacak Vendor, Multi-Termin DP & Bukti Bayar", "included": true},
      {"label": "Angpao & Gift Tracker", "included": true},
      {"label": "Mode Offline PWA + Sinkronisasi Real-time", "included": true},
      {"label": "Honeymoon Planner & Dompet Multi-Mata Uang", "included": false},
      {"label": "Kalkulator Uang Jajan Harian & Checklist Travel", "included": false}
    ]'::jsonb,
    TRUE
),
(
    'COMPLETE_PASS',
    'Complete Couple Pass',
    'Ekosistem lengkap dari akad, resepsi, hingga bulan madu.',
    149000,
    249000,
    'Paling Populer',
    TRUE,
    '[
      {"label": "Akses seumur hidup (1x bayar untuk 2 akun pasangan)", "included": true},
      {"label": "Smart Wedding Budget Allocator & Split Funding", "included": true},
      {"label": "Pelacak Vendor, Multi-Termin DP & Bukti Bayar", "included": true},
      {"label": "Angpao Bridge langsung ke Dompet Honeymoon", "included": true},
      {"label": "Mode Offline PWA + Sinkronisasi Real-time", "included": true},
      {"label": "Honeymoon Planner & Dompet Multi-Mata Uang", "included": true},
      {"label": "Kalkulator Uang Jajan Harian & Checklist Travel", "included": true}
    ]'::jsonb,
    TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 3. TABEL PROMO CODES (Dikelola oleh Admin di /admin)
CREATE TABLE IF NOT EXISTS public.promo_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(32) UNIQUE NOT NULL,
    discount_type VARCHAR(16) NOT NULL CHECK (discount_type IN ('PERCENT', 'FIXED')),
    discount_value NUMERIC(12, 2) NOT NULL CHECK (discount_value > 0),
    description TEXT NOT NULL DEFAULT '',
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    max_uses INTEGER CHECK (max_uses IS NULL OR max_uses > 0),
    used_count INTEGER DEFAULT 0 NOT NULL CHECK (used_count >= 0),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_promo_codes_code ON public.promo_codes(code);

DROP TRIGGER IF EXISTS trg_promo_codes_updated_at ON public.promo_codes;
CREATE TRIGGER trg_promo_codes_updated_at
    BEFORE UPDATE ON public.promo_codes
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

-- Validasi promo dilakukan lewat server route (/api/promo/validate & /api/checkout)
-- sehingga tidak perlu mengekspos daftar semua promo ke publik secara langsung.

INSERT INTO public.promo_codes (code, discount_type, discount_value, description, is_active)
VALUES
    ('NIKAH2027', 'PERCENT', 15, 'Diskon 15% Spesial Calon Pengantin 2026', TRUE),
    ('COUPLE20', 'FIXED', 20000, 'Potongan langsung Rp20.000', TRUE),
    ('EARLYBIRD', 'PERCENT', 20, 'Diskon 20% Early Bird', TRUE)
ON CONFLICT (code) DO NOTHING;

-- 4. TABEL SITE CONTENTS (CMS Landing Hero, Banner Promo, Kurs Default)
CREATE TABLE IF NOT EXISTS public.site_contents (
    key VARCHAR(64) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

DROP TRIGGER IF EXISTS trg_site_contents_updated_at ON public.site_contents;
CREATE TRIGGER trg_site_contents_updated_at
    BEFORE UPDATE ON public.site_contents
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.site_contents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "site_contents_public_read" ON public.site_contents;
CREATE POLICY "site_contents_public_read"
    ON public.site_contents FOR SELECT
    TO anon, authenticated
    USING (TRUE);

INSERT INTO public.site_contents (key, value)
VALUES
(
    'hero',
    '{
      "badge": "From \"I Do\" to Honeymoon • PWA Offline-First",
      "headline": "Atur Budget Nikah & Bulan Madu",
      "headlineAccent": "Tanpa Drama",
      "headlineSuffix": "Bersama Pasangan",
      "subheadline": "Lacak estimasi vs harga deal vendor, jadwalkan termin DP, pisahkan porsi dana keluarga, hingga ubah saldo angpao menjadi dompet honeymoon — semuanya tersinkronisasi rapi di HP Anda berdua.",
      "primaryCta": "Aktifkan Couple Pass",
      "secondaryCta": "Lihat Paket Couple Pass"
    }'::jsonb
),
(
    'announcement',
    '{
      "enabled": true,
      "text": "Promo Calon Pengantin 2026: Gunakan kode NIKAH2027 saat checkout untuk diskon 15%!",
      "promoCode": "NIKAH2027"
    }'::jsonb
),
(
    'default_exchange_rates',
    '{
      "JPY": 105,
      "SGD": 12000,
      "THB": 465,
      "MYR": 3650,
      "KRW": 11.5,
      "EUR": 17200,
      "USD": 16000,
      "AUD": 10500
    }'::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- 5. TABEL PUSH SUBSCRIPTIONS (Web Push Notifications H-3 Jatuh Tempo)
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    endpoint TEXT UNIQUE NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_workspace ON public.push_subscriptions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON public.push_subscriptions(user_id);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "push_subscriptions_select_own" ON public.push_subscriptions;
CREATE POLICY "push_subscriptions_select_own"
    ON public.push_subscriptions FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS "push_subscriptions_insert_own" ON public.push_subscriptions;
CREATE POLICY "push_subscriptions_insert_own"
    ON public.push_subscriptions FOR INSERT
    TO authenticated
    WITH CHECK (
        user_id = auth.uid()
        AND public.is_workspace_member(workspace_id)
    );

DROP POLICY IF EXISTS "push_subscriptions_delete_own" ON public.push_subscriptions;
CREATE POLICY "push_subscriptions_delete_own"
    ON public.push_subscriptions FOR DELETE
    TO authenticated
    USING (user_id = auth.uid());


-- ============================================================================
-- END OF MIGRATION 003 / START OF MIGRATION 004
-- ============================================================================


-- ============================================================================
-- NikahPlan - Migration 004: Digital Wedding Invitation Builder (COMPLETE_PASS)
-- Menambahkan tabel wedding_invitations, invitation_rsvps, storage bucket publik
-- `invitations`, dan pembaruan daftar fitur paket Complete Couple Pass.
-- ============================================================================

-- 1. HELPER FUNCTION: Cek apakah workspace berpaket COMPLETE_PASS
CREATE OR REPLACE FUNCTION public.is_complete_pass_workspace(target_workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspaces w
        WHERE w.id = target_workspace_id
          AND w.plan = 'COMPLETE_PASS'
    );
$$;

-- 2. TABEL WEDDING INVITATIONS (1 Undangan Digital per Workspace)
CREATE TABLE IF NOT EXISTS public.wedding_invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID UNIQUE NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    slug VARCHAR(64) UNIQUE NOT NULL,
    is_published BOOLEAN DEFAULT FALSE NOT NULL,
    theme VARCHAR(24) DEFAULT 'BOTANICAL_SAGE' NOT NULL CHECK (
        theme IN ('BOTANICAL_SAGE', 'WARM_TERRACOTTA', 'CLASSIC_GOLD', 'MIDNIGHT_GARDEN')
    ),

    -- Profil Mempelai Pria
    groom_name TEXT NOT NULL DEFAULT '',
    groom_full_name TEXT NOT NULL DEFAULT '',
    groom_parents TEXT NOT NULL DEFAULT '',
    groom_instagram TEXT,

    -- Profil Mempelai Wanita
    bride_name TEXT NOT NULL DEFAULT '',
    bride_full_name TEXT NOT NULL DEFAULT '',
    bride_parents TEXT NOT NULL DEFAULT '',
    bride_instagram TEXT,

    -- Pembuka & Cover
    opening_quote TEXT NOT NULL DEFAULT 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
    quote_source TEXT NOT NULL DEFAULT 'QS. Ar-Rum: 21',
    cover_photo_url TEXT,

    -- Acara Akad Nikah
    akad_date DATE,
    akad_time TEXT NOT NULL DEFAULT '08:00 - 10:00 WIB',
    akad_venue TEXT NOT NULL DEFAULT '',
    akad_address TEXT NOT NULL DEFAULT '',
    akad_maps_url TEXT,

    -- Acara Resepsi
    resepsi_date DATE,
    resepsi_time TEXT NOT NULL DEFAULT '11:00 - 14:00 WIB',
    resepsi_venue TEXT NOT NULL DEFAULT '',
    resepsi_address TEXT NOT NULL DEFAULT '',
    resepsi_maps_url TEXT,

    -- Kisah Cinta, Amplop Digital & Galeri (JSONB)
    love_stories JSONB DEFAULT '[]'::jsonb NOT NULL,
    gift_accounts JSONB DEFAULT '[]'::jsonb NOT NULL,
    gift_address TEXT,
    gallery_urls JSONB DEFAULT '[]'::jsonb NOT NULL,

    -- Pengaturan Tampilan
    show_rsvp BOOLEAN DEFAULT TRUE NOT NULL,
    show_gift BOOLEAN DEFAULT TRUE NOT NULL,
    closing_message TEXT NOT NULL DEFAULT 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.',

    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wedding_invitations_slug ON public.wedding_invitations(slug);
CREATE INDEX IF NOT EXISTS idx_wedding_invitations_workspace ON public.wedding_invitations(workspace_id);

DROP TRIGGER IF EXISTS trg_wedding_invitations_updated_at ON public.wedding_invitations;
CREATE TRIGGER trg_wedding_invitations_updated_at
    BEFORE UPDATE ON public.wedding_invitations
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.wedding_invitations ENABLE ROW LEVEL SECURITY;

-- Publik boleh membaca undangan yang sudah dipublikasikan; member workspace boleh membaca draft
DROP POLICY IF EXISTS "wedding_invitations_select_public_or_member" ON public.wedding_invitations;
CREATE POLICY "wedding_invitations_select_public_or_member"
    ON public.wedding_invitations FOR SELECT
    TO anon, authenticated
    USING (
        is_published = TRUE
        OR public.is_workspace_member(workspace_id)
    );

-- Hanya member workspace berpaket COMPLETE_PASS yang boleh membuat/mengubah/menghapus
DROP POLICY IF EXISTS "wedding_invitations_insert_complete_pass" ON public.wedding_invitations;
CREATE POLICY "wedding_invitations_insert_complete_pass"
    ON public.wedding_invitations FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_workspace_member(workspace_id)
        AND public.is_complete_pass_workspace(workspace_id)
    );

DROP POLICY IF EXISTS "wedding_invitations_update_complete_pass" ON public.wedding_invitations;
CREATE POLICY "wedding_invitations_update_complete_pass"
    ON public.wedding_invitations FOR UPDATE
    TO authenticated
    USING (
        public.is_workspace_member(workspace_id)
        AND public.is_complete_pass_workspace(workspace_id)
    )
    WITH CHECK (
        public.is_workspace_member(workspace_id)
        AND public.is_complete_pass_workspace(workspace_id)
    );

DROP POLICY IF EXISTS "wedding_invitations_delete_complete_pass" ON public.wedding_invitations;
CREATE POLICY "wedding_invitations_delete_complete_pass"
    ON public.wedding_invitations FOR DELETE
    TO authenticated
    USING (
        public.is_workspace_member(workspace_id)
        AND public.is_complete_pass_workspace(workspace_id)
    );

-- 3. TABEL INVITATION RSVPS (Konfirmasi Kehadiran & Dinding Ucapan Tamu)
CREATE TABLE IF NOT EXISTS public.invitation_rsvps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invitation_id UUID NOT NULL REFERENCES public.wedding_invitations(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    guest_name TEXT NOT NULL,
    attendance VARCHAR(16) NOT NULL CHECK (attendance IN ('HADIR', 'TIDAK_HADIR', 'RAGU')),
    guest_count INTEGER DEFAULT 1 NOT NULL CHECK (guest_count >= 1 AND guest_count <= 10),
    message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invitation_rsvps_invitation ON public.invitation_rsvps(invitation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invitation_rsvps_workspace ON public.invitation_rsvps(workspace_id);

ALTER TABLE public.invitation_rsvps ENABLE ROW LEVEL SECURITY;

-- Publik boleh membaca ucapan pada undangan yang dipublikasikan; member boleh membaca semua RSVP miliknya
DROP POLICY IF EXISTS "invitation_rsvps_select_public_or_member" ON public.invitation_rsvps;
CREATE POLICY "invitation_rsvps_select_public_or_member"
    ON public.invitation_rsvps FOR SELECT
    TO anon, authenticated
    USING (
        public.is_workspace_member(workspace_id)
        OR EXISTS (
            SELECT 1 FROM public.wedding_invitations wi
            WHERE wi.id = invitation_id AND wi.is_published = TRUE
        )
    );

-- Tamu publik boleh mengirim RSVP pada undangan yang dipublikasikan
DROP POLICY IF EXISTS "invitation_rsvps_insert_published" ON public.invitation_rsvps;
CREATE POLICY "invitation_rsvps_insert_published"
    ON public.invitation_rsvps FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.wedding_invitations wi
            WHERE wi.id = invitation_id
              AND wi.workspace_id = workspace_id
              AND wi.is_published = TRUE
              AND wi.show_rsvp = TRUE
        )
    );

-- Member workspace boleh menghapus ucapan (moderasi spam)
DROP POLICY IF EXISTS "invitation_rsvps_delete_member" ON public.invitation_rsvps;
CREATE POLICY "invitation_rsvps_delete_member"
    ON public.invitation_rsvps FOR DELETE
    TO authenticated
    USING (public.is_workspace_member(workspace_id));

-- 4. SUPABASE STORAGE BUCKET PUBLIK: invitations (Cover & Galeri Prewedding)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'invitations',
    'invitations',
    TRUE,
    3145728, -- 3 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "invitations_public_read" ON storage.objects;
CREATE POLICY "invitations_public_read"
    ON storage.objects FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'invitations');

DROP POLICY IF EXISTS "invitations_insert_workspace_member" ON storage.objects;
CREATE POLICY "invitations_insert_workspace_member"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'invitations'
        AND public.is_workspace_member(((storage.foldername(name))[1])::UUID)
        AND public.is_complete_pass_workspace(((storage.foldername(name))[1])::UUID)
    );

DROP POLICY IF EXISTS "invitations_delete_workspace_member" ON storage.objects;
CREATE POLICY "invitations_delete_workspace_member"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'invitations'
        AND public.is_workspace_member(((storage.foldername(name))[1])::UUID)
    );

-- 5. PERBARUI FITUR PADA TABEL pricing_plans (tambahkan poin Undangan Online bila belum ada)
UPDATE public.pricing_plans
SET features = features || '[{"label": "Buat Undangan Online Sendiri (4 Tema + RSVP & Buku Tamu)", "included": false}]'::jsonb
WHERE id = 'WEDDING_ONLY'
  AND NOT (features::text ILIKE '%Undangan Online%');

UPDATE public.pricing_plans
SET features = features || '[{"label": "Buat Undangan Online Sendiri (4 Tema + RSVP & Buku Tamu)", "included": true}]'::jsonb
WHERE id = 'COMPLETE_PASS'
  AND NOT (features::text ILIKE '%Undangan Online%');


-- ============================================================================
-- NikahPlan - Migration 005: Digital Invitation Themes V2 (8 Tema Beragam Layout)
-- Memperluas kolom `theme` pada `public.wedding_invitations` untuk mendukung
-- 4 tema baru berstruktur layout & ornamen berbeda:
--   MINIMAL_EDITORIAL, JAVANESE_HERITAGE, POLAROID_SCRAPBOOK, SAKURA_BLUSH
-- ============================================================================

ALTER TABLE public.wedding_invitations
    ALTER COLUMN theme TYPE VARCHAR(32);

DO $$
DECLARE
    constraint_rec RECORD;
BEGIN
    FOR constraint_rec IN
        SELECT c.conname
        FROM pg_constraint c
        JOIN pg_class t ON c.conrelid = t.oid
        JOIN pg_namespace n ON t.relnamespace = n.oid
        WHERE n.nspname = 'public'
          AND t.relname = 'wedding_invitations'
          AND c.contype = 'c'
          AND pg_get_constraintdef(c.oid) ILIKE '%theme%'
    LOOP
        EXECUTE format(
            'ALTER TABLE public.wedding_invitations DROP CONSTRAINT IF EXISTS %I',
            constraint_rec.conname
        );
    END LOOP;
END $$;

ALTER TABLE public.wedding_invitations
    ADD CONSTRAINT wedding_invitations_theme_check CHECK (
        theme IN (
            'BOTANICAL_SAGE',
            'WARM_TERRACOTTA',
            'CLASSIC_GOLD',
            'MIDNIGHT_GARDEN',
            'MINIMAL_EDITORIAL',
            'JAVANESE_HERITAGE',
            'POLAROID_SCRAPBOOK',
            'SAKURA_BLUSH'
        )
    );

-- Perbarui teks fitur pada pricing_plans bila sudah ada
UPDATE public.pricing_plans
SET features = (
    SELECT jsonb_agg(
        CASE
            WHEN elem->>'label' ILIKE 'Buat Undangan Online Sendiri%'
            THEN jsonb_set(
                elem,
                '{label}',
                '"Buat Undangan Online Sendiri (8 Tema Beragam Layout + RSVP & Buku Tamu)"'::jsonb
            )
            ELSE elem
        END
    )
    FROM jsonb_array_elements(features) elem
)
WHERE id IN ('WEDDING_ONLY', 'COMPLETE_PASS');


-- ============================================================================
-- NikahPlan - Migration 006: Customer Service (Tiket 2 Arah) & Customer Feedback
-- Menambahkan tabel:
--   1. public.customer_feedbacks (saran, request fitur, bug, ulasan rating 1-5)
--   2. public.support_tickets    (tiket bantuan customer service)
--   3. public.support_messages   (percakapan 2 arah user <-> admin CS)
-- serta seed konfigurasi `support_contact` pada public.site_contents.
-- ============================================================================

-- 1. TABEL CUSTOMER FEEDBACKS
CREATE TABLE IF NOT EXISTS public.customer_feedbacks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
    sender_name TEXT NOT NULL DEFAULT 'Pengguna NikahPlan',
    sender_email TEXT,
    category VARCHAR(24) NOT NULL DEFAULT 'SUGGESTION' CHECK (
        category IN ('BUG', 'FEATURE', 'SUGGESTION', 'PRAISE')
    ),
    rating SMALLINT CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
    page_path TEXT,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW' CHECK (
        status IN ('NEW', 'REVIEWED', 'RESOLVED')
    ),
    admin_reply TEXT,
    is_public_testimonial BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_customer_feedbacks_user ON public.customer_feedbacks(user_id);
CREATE INDEX IF NOT EXISTS idx_customer_feedbacks_status ON public.customer_feedbacks(status, created_at DESC);

DROP TRIGGER IF EXISTS trg_customer_feedbacks_updated_at ON public.customer_feedbacks;
CREATE TRIGGER trg_customer_feedbacks_updated_at
    BEFORE UPDATE ON public.customer_feedbacks
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.customer_feedbacks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "customer_feedbacks_select_own" ON public.customer_feedbacks;
CREATE POLICY "customer_feedbacks_select_own"
    ON public.customer_feedbacks FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "customer_feedbacks_insert_own" ON public.customer_feedbacks;
CREATE POLICY "customer_feedbacks_insert_own"
    ON public.customer_feedbacks FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- 2. TABEL SUPPORT TICKETS (CUSTOMER SERVICE)
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_code VARCHAR(24) UNIQUE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
    requester_name TEXT NOT NULL DEFAULT 'Pengguna NikahPlan',
    requester_email TEXT,
    topic VARCHAR(24) NOT NULL DEFAULT 'LAINNYA' CHECK (
        topic IN ('PEMBAYARAN', 'AKUN_PASANGAN', 'UNDANGAN', 'TEKNIS', 'LAINNYA')
    ),
    subject TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (
        status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')
    ),
    last_message_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_user ON public.support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets(status, last_message_at DESC);

DROP TRIGGER IF EXISTS trg_support_tickets_updated_at ON public.support_tickets;
CREATE TRIGGER trg_support_tickets_updated_at
    BEFORE UPDATE ON public.support_tickets
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "support_tickets_select_own" ON public.support_tickets;
CREATE POLICY "support_tickets_select_own"
    ON public.support_tickets FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "support_tickets_insert_own" ON public.support_tickets;
CREATE POLICY "support_tickets_insert_own"
    ON public.support_tickets FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- 3. TABEL SUPPORT MESSAGES (PERCAKAPAN 2 ARAH TIKET CS)
CREATE TABLE IF NOT EXISTS public.support_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
    sender_role VARCHAR(16) NOT NULL CHECK (sender_role IN ('USER', 'ADMIN')),
    sender_name TEXT NOT NULL DEFAULT 'Pengguna',
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON public.support_messages(ticket_id, created_at ASC);

ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "support_messages_select_own_ticket" ON public.support_messages;
CREATE POLICY "support_messages_select_own_ticket"
    ON public.support_messages FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.support_tickets st
            WHERE st.id = ticket_id AND st.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "support_messages_insert_own_ticket" ON public.support_messages;
CREATE POLICY "support_messages_insert_own_ticket"
    ON public.support_messages FOR INSERT
    TO authenticated
    WITH CHECK (
        sender_role = 'USER'
        AND EXISTS (
            SELECT 1 FROM public.support_tickets st
            WHERE st.id = ticket_id AND st.user_id = auth.uid()
        )
    );

-- 4. SEED KONTAK CUSTOMER SERVICE DINAMIS DI site_contents
INSERT INTO public.site_contents (key, value)
VALUES (
    'support_contact',
    '{
      "whatsappNumber": "6281234567890",
      "email": "support@nikahplan.id",
      "operationalHours": "Senin–Minggu, 09.00–21.00 WIB",
      "responseEstimate": "Rata-rata balas < 15 menit pada jam operasional"
    }'::jsonb
)
ON CONFLICT (key) DO NOTHING;


-- =============================================================================
-- Migration 007: Musik Ambient untuk Undangan Pernikahan Online
-- Menambahkan kolom music_preset & music_url pada tabel wedding_invitations
-- =============================================================================

ALTER TABLE public.wedding_invitations
  ADD COLUMN IF NOT EXISTS music_preset TEXT NOT NULL DEFAULT 'ROMANTIC_PIANO'
    CHECK (music_preset IN ('OFF', 'ROMANTIC_PIANO', 'MUSIC_BOX', 'HARP_GARDEN', 'JAVANESE_AMBIENT', 'CUSTOM')),
  ADD COLUMN IF NOT EXISTS music_url TEXT;


-- =============================================================================
-- Migration 008: Tabungan Menuju Hari-H, Kandidat Vendor & Activity Log Pasangan
-- =============================================================================

ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS monthly_saving_groom NUMERIC(15, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS monthly_saving_bride NUMERIC(15, 2) NOT NULL DEFAULT 0;

ALTER TABLE public.budget_items
  ADD COLUMN IF NOT EXISTS candidates JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS public.savings_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  entry_month VARCHAR(7) NOT NULL,
  contributor VARCHAR(16) NOT NULL DEFAULT 'JOINT'
    CHECK (contributor IN ('GROOM', 'BRIDE', 'JOINT')),
  amount NUMERIC(15, 2) NOT NULL CHECK (amount >= 0),
  notes TEXT,
  saved_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_savings_entries_workspace
  ON public.savings_entries(workspace_id, saved_date DESC);

ALTER TABLE public.savings_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "savings_entries_select_member" ON public.savings_entries;
CREATE POLICY "savings_entries_select_member"
  ON public.savings_entries FOR SELECT
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "savings_entries_insert_member" ON public.savings_entries;
CREATE POLICY "savings_entries_insert_member"
  ON public.savings_entries FOR INSERT
  TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "savings_entries_update_member" ON public.savings_entries;
CREATE POLICY "savings_entries_update_member"
  ON public.savings_entries FOR UPDATE
  TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "savings_entries_delete_member" ON public.savings_entries;
CREATE POLICY "savings_entries_delete_member"
  ON public.savings_entries FOR DELETE
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE TABLE IF NOT EXISTS public.workspace_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  action_type VARCHAR(32) NOT NULL DEFAULT 'UPDATE',
  summary TEXT NOT NULL,
  entity_path VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workspace_activities_workspace
  ON public.workspace_activities(workspace_id, created_at DESC);

ALTER TABLE public.workspace_activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "workspace_activities_select_member" ON public.workspace_activities;
CREATE POLICY "workspace_activities_select_member"
  ON public.workspace_activities FOR SELECT
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "workspace_activities_insert_member" ON public.workspace_activities;
CREATE POLICY "workspace_activities_insert_member"
  ON public.workspace_activities FOR INSERT
  TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'savings_entries'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.savings_entries;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'workspace_activities'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.workspace_activities;
  END IF;
END $$;


-- ============================================================================
-- Migration 009: Program Referral Pasangan (v1.1.0 Growth Engine)
-- ============================================================================
ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS referral_code TEXT;

UPDATE public.workspaces
SET referral_code = 'REF-' || UPPER(SUBSTRING(REPLACE(id::TEXT, '-', '') FROM 1 FOR 6))
WHERE referral_code IS NULL OR TRIM(referral_code) = '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_workspaces_referral_code
  ON public.workspaces (UPPER(referral_code))
  WHERE referral_code IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.referral_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL UNIQUE,
  referral_code TEXT NOT NULL,
  discount_amount NUMERIC(14, 2) NOT NULL DEFAULT 20000,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'EXPIRED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_referral_redemptions_referrer
  ON public.referral_redemptions (referrer_workspace_id, status);

CREATE INDEX IF NOT EXISTS idx_referral_redemptions_order
  ON public.referral_redemptions (order_id);

ALTER TABLE public.referral_redemptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Workspace members can view own referral redemptions"
  ON public.referral_redemptions;

CREATE POLICY "Workspace members can view own referral redemptions"
  ON public.referral_redemptions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.workspace_members wm
      WHERE wm.workspace_id = referral_redemptions.referrer_workspace_id
        AND wm.user_id = auth.uid()
    )
  );


-- ============================================================================
-- Migration 010: Guest Checkout-First (Checkout Dulu -> Daftar/Klaim Akun)
-- ============================================================================
ALTER TABLE public.subscriptions
  ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS guest_email TEXT,
  ADD COLUMN IF NOT EXISTS guest_name TEXT,
  ADD COLUMN IF NOT EXISTS guest_whatsapp TEXT,
  ADD COLUMN IF NOT EXISTS claim_token TEXT,
  ADD COLUMN IF NOT EXISTS password_set_required BOOLEAN DEFAULT FALSE NOT NULL,
  ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_claim_token
  ON public.subscriptions (claim_token)
  WHERE claim_token IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_subscriptions_guest_email_unclaimed
  ON public.subscriptions (LOWER(guest_email), status)
  WHERE user_id IS NULL AND guest_email IS NOT NULL;

ALTER TABLE public.referral_redemptions
  ALTER COLUMN referred_user_id DROP NOT NULL;


-- ============================================================================
-- Migration 012: 4 Tema Undangan Digital Anak Muda / Gen-Z (Total 12 Tema)
-- ============================================================================
ALTER TABLE public.wedding_invitations
  ALTER COLUMN theme TYPE VARCHAR(32);

ALTER TABLE public.wedding_invitations
  DROP CONSTRAINT IF EXISTS wedding_invitations_theme_check;

ALTER TABLE public.wedding_invitations
  ADD CONSTRAINT wedding_invitations_theme_check CHECK (
    theme IN (
      'NEWSPAPER_ZINE',
      'AURA_GLASS',
      'CINEMA_TICKET',
      'MATCHA_MINIMAL',
      'BOTANICAL_SAGE',
      'MINIMAL_EDITORIAL',
      'JAVANESE_HERITAGE',
      'POLAROID_SCRAPBOOK',
      'SAKURA_BLUSH',
      'WARM_TERRACOTTA',
      'CLASSIC_GOLD',
      'MIDNIGHT_GARDEN'
    )
  );


-- ============================================================================
-- Migration 011: First-Party User & Button Click Analytics
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'button_click', 'funnel_event')),
  event_name TEXT NOT NULL,
  button_label TEXT,
  page_path TEXT NOT NULL,
  section TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  device_type TEXT DEFAULT 'desktop' NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at
  ON public.analytics_events (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_type_name_created
  ON public.analytics_events (event_type, event_name, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_page_created
  ON public.analytics_events (page_path, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_session_created
  ON public.analytics_events (session_id, created_at DESC);

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;


-- =============================================================================
-- Migration 013: Modul Eksklusif Complete Couple Pass
-- (wedding_rundowns, kua_documents, seserahan_items, wedding_tasks)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.wedding_rundowns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  event_phase VARCHAR(24) NOT NULL DEFAULT 'AKAD'
    CHECK (event_phase IN ('PERSIAPAN', 'AKAD', 'RESEPSI', 'LAINNYA')),
  start_time VARCHAR(5) NOT NULL DEFAULT '08:00',
  end_time VARCHAR(5),
  title TEXT NOT NULL,
  pic TEXT,
  location TEXT,
  notes TEXT,
  status VARCHAR(16) NOT NULL DEFAULT 'PLANNED'
    CHECK (status IN ('PLANNED', 'CONFIRMED', 'DONE')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wedding_rundowns_workspace
  ON public.wedding_rundowns(workspace_id, sort_order, start_time);

DROP TRIGGER IF EXISTS trg_wedding_rundowns_updated_at ON public.wedding_rundowns;
CREATE TRIGGER trg_wedding_rundowns_updated_at
  BEFORE UPDATE ON public.wedding_rundowns
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.wedding_rundowns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wedding_rundowns_select_member" ON public.wedding_rundowns;
CREATE POLICY "wedding_rundowns_select_member"
  ON public.wedding_rundowns FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_rundowns_insert_member" ON public.wedding_rundowns;
CREATE POLICY "wedding_rundowns_insert_member"
  ON public.wedding_rundowns FOR INSERT TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_rundowns_update_member" ON public.wedding_rundowns;
CREATE POLICY "wedding_rundowns_update_member"
  ON public.wedding_rundowns FOR UPDATE TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_rundowns_delete_member" ON public.wedding_rundowns;
CREATE POLICY "wedding_rundowns_delete_member"
  ON public.wedding_rundowns FOR DELETE TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE TABLE IF NOT EXISTS public.kua_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  owner_side VARCHAR(16) NOT NULL DEFAULT 'JOINT'
    CHECK (owner_side IN ('GROOM', 'BRIDE', 'JOINT')),
  doc_code VARCHAR(32),
  title TEXT NOT NULL,
  institution TEXT,
  status VARCHAR(16) NOT NULL DEFAULT 'TODO'
    CHECK (status IN ('TODO', 'IN_PROGRESS', 'READY', 'SUBMITTED')),
  due_date DATE,
  notes TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kua_documents_workspace
  ON public.kua_documents(workspace_id, owner_side, sort_order);

DROP TRIGGER IF EXISTS trg_kua_documents_updated_at ON public.kua_documents;
CREATE TRIGGER trg_kua_documents_updated_at
  BEFORE UPDATE ON public.kua_documents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.kua_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kua_documents_select_member" ON public.kua_documents;
CREATE POLICY "kua_documents_select_member"
  ON public.kua_documents FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "kua_documents_insert_member" ON public.kua_documents;
CREATE POLICY "kua_documents_insert_member"
  ON public.kua_documents FOR INSERT TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "kua_documents_update_member" ON public.kua_documents;
CREATE POLICY "kua_documents_update_member"
  ON public.kua_documents FOR UPDATE TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "kua_documents_delete_member" ON public.kua_documents;
CREATE POLICY "kua_documents_delete_member"
  ON public.kua_documents FOR DELETE TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE TABLE IF NOT EXISTS public.seserahan_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  item_type VARCHAR(24) NOT NULL DEFAULT 'SESERAHAN'
    CHECK (item_type IN ('MAHAR', 'SESERAHAN', 'ANGSUL_ANGSUL', 'HADIAH_KELUARGA')),
  category TEXT NOT NULL DEFAULT 'Lainnya',
  title TEXT NOT NULL,
  estimated_price NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (estimated_price >= 0),
  actual_price NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (actual_price >= 0),
  status VARCHAR(16) NOT NULL DEFAULT 'PLANNED'
    CHECK (status IN ('PLANNED', 'BOUGHT', 'WRAPPED', 'DELIVERED')),
  box_label TEXT,
  notes TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seserahan_items_workspace
  ON public.seserahan_items(workspace_id, item_type, sort_order);

DROP TRIGGER IF EXISTS trg_seserahan_items_updated_at ON public.seserahan_items;
CREATE TRIGGER trg_seserahan_items_updated_at
  BEFORE UPDATE ON public.seserahan_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.seserahan_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "seserahan_items_select_member" ON public.seserahan_items;
CREATE POLICY "seserahan_items_select_member"
  ON public.seserahan_items FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "seserahan_items_insert_member" ON public.seserahan_items;
CREATE POLICY "seserahan_items_insert_member"
  ON public.seserahan_items FOR INSERT TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "seserahan_items_update_member" ON public.seserahan_items;
CREATE POLICY "seserahan_items_update_member"
  ON public.seserahan_items FOR UPDATE TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "seserahan_items_delete_member" ON public.seserahan_items;
CREATE POLICY "seserahan_items_delete_member"
  ON public.seserahan_items FOR DELETE TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE TABLE IF NOT EXISTS public.wedding_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  phase VARCHAR(24) NOT NULL DEFAULT 'H_MINUS_6'
    CHECK (phase IN (
      'H_MINUS_12', 'H_MINUS_9', 'H_MINUS_6',
      'H_MINUS_3', 'H_MINUS_1', 'H_DAY', 'POST_WEDDING'
    )),
  title TEXT NOT NULL,
  assignee VARCHAR(16) NOT NULL DEFAULT 'BOTH'
    CHECK (assignee IN ('GROOM', 'BRIDE', 'BOTH', 'FAMILY', 'WO')),
  priority VARCHAR(16) NOT NULL DEFAULT 'MEDIUM'
    CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
  is_done BOOLEAN NOT NULL DEFAULT FALSE,
  due_date DATE,
  notes TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wedding_tasks_workspace
  ON public.wedding_tasks(workspace_id, phase, sort_order);

DROP TRIGGER IF EXISTS trg_wedding_tasks_updated_at ON public.wedding_tasks;
CREATE TRIGGER trg_wedding_tasks_updated_at
  BEFORE UPDATE ON public.wedding_tasks
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.wedding_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wedding_tasks_select_member" ON public.wedding_tasks;
CREATE POLICY "wedding_tasks_select_member"
  ON public.wedding_tasks FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_tasks_insert_member" ON public.wedding_tasks;
CREATE POLICY "wedding_tasks_insert_member"
  ON public.wedding_tasks FOR INSERT TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_tasks_update_member" ON public.wedding_tasks;
CREATE POLICY "wedding_tasks_update_member"
  ON public.wedding_tasks FOR UPDATE TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_tasks_delete_member" ON public.wedding_tasks;
CREATE POLICY "wedding_tasks_delete_member"
  ON public.wedding_tasks FOR DELETE TO authenticated
  USING (public.is_workspace_member(workspace_id));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'wedding_rundowns'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.wedding_rundowns;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'kua_documents'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.kua_documents;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'seserahan_items'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.seserahan_items;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'wedding_tasks'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.wedding_tasks;
  END IF;
END $$;


-- 6. Sinkronkan harga & daftar fitur paket pada tabel pricing_plans secara idempoten
UPDATE public.pricing_plans
SET
  price = 49000,
  original_price = 99000
WHERE id = 'WEDDING_ONLY';

UPDATE public.pricing_plans
SET
  price = 59000,
  original_price = 149000,
  tagline = 'Paket terlengkap: Budget + Undangan Digital + Tabungan, Rundown, KUA, Seserahan, Timeline & Honeymoon.'
WHERE id = 'COMPLETE_PASS';

UPDATE public.pricing_plans
SET features = features || '[{"label": "Tabungan Bersama & Proyeksi Cashflow Menuju Hari-H", "included": false}]'::jsonb
WHERE id = 'WEDDING_ONLY'
  AND NOT (features::text ILIKE '%Tabungan Bersama%');

UPDATE public.pricing_plans
SET features = features || '[{"label": "Rundown Acara (Salin WA), Dokumen KUA, Seserahan & Timeline H-12", "included": false}]'::jsonb
WHERE id = 'WEDDING_ONLY'
  AND NOT (features::text ILIKE '%Rundown Acara%');

UPDATE public.pricing_plans
SET features = features || '[{"label": "Tabungan Bersama & Proyeksi Cashflow Menuju Hari-H", "included": true}]'::jsonb
WHERE id = 'COMPLETE_PASS'
  AND NOT (features::text ILIKE '%Tabungan Bersama%');

UPDATE public.pricing_plans
SET features = features || '[{"label": "Rundown Acara (Salin WA), Dokumen KUA, Seserahan & Timeline H-12", "included": true}]'::jsonb
WHERE id = 'COMPLETE_PASS'
  AND NOT (features::text ILIKE '%Rundown Acara%');


-- =============================================================================
-- Migration 014: Migrasi Payment Gateway ke Fintar (https://api.fintar.id)
-- =============================================================================

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS payment_gateway VARCHAR(24) NOT NULL DEFAULT 'fintar',
  ADD COLUMN IF NOT EXISTS gateway_transaction_id TEXT,
  ADD COLUMN IF NOT EXISTS checkout_url TEXT;

CREATE INDEX IF NOT EXISTS idx_subscriptions_gateway_tx_id
  ON public.subscriptions(gateway_transaction_id)
  WHERE gateway_transaction_id IS NOT NULL;
