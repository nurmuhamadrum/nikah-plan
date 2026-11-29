-- ============================================================================
-- Migration 009: Program Referral Pasangan (v1.1.0 Growth Engine)
-- ============================================================================
-- Menambahkan kode referral unik pada setiap workspace serta tabel pelacakan
-- penukaran referral (referral_redemptions) saat pasangan lain mendaftar
-- menggunakan kode/link referral.

ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS referral_code TEXT;

-- Backfill kode referral unik untuk workspace yang sudah ada (format REF-XXXXXX)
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
