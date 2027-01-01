-- =============================================================================
-- Migration 014: Migrasi Payment Gateway ke Fintar (https://api.fintar.id)
-- Menambahkan kolom gateway generik pada tabel `subscriptions` tanpa menghapus
-- kolom lama (`snap_token`) agar histori transaksi sebelumnya tetap aman.
-- =============================================================================

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS payment_gateway VARCHAR(24) NOT NULL DEFAULT 'fintar',
  ADD COLUMN IF NOT EXISTS gateway_transaction_id TEXT,
  ADD COLUMN IF NOT EXISTS checkout_url TEXT;

CREATE INDEX IF NOT EXISTS idx_subscriptions_gateway_tx_id
  ON public.subscriptions(gateway_transaction_id)
  WHERE gateway_transaction_id IS NOT NULL;
