-- ============================================================================
-- Migration 012: 4 Tema Undangan Digital Anak Muda / Gen-Z (Total 12 Tema)
-- Tema baru: NEWSPAPER_ZINE, AURA_GLASS, CINEMA_TICKET, MATCHA_MINIMAL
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
