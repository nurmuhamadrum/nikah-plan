-- ============================================================================
-- Migration 010: Guest Checkout-First (Checkout Dulu -> Daftar/Klaim Akun)
-- ============================================================================
-- 1. Izinkan subscriptions.user_id bernilai NULL untuk transaksi guest sebelum klaim akun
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

-- 2. Izinkan referral_redemptions.referred_user_id bernilai NULL sementara untuk guest checkout
ALTER TABLE public.referral_redemptions
  ALTER COLUMN referred_user_id DROP NOT NULL;
