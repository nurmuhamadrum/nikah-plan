-- =============================================================================
-- Migration 013: Modul Eksklusif Complete Couple Pass
-- 1. wedding_rundowns  (Rundown Acara)
-- 2. kua_documents     (Dokumen KUA & Legal)
-- 3. seserahan_items   (Seserahan & Hadiah)
-- 4. wedding_tasks     (Checklist & Timeline)
-- Catatan: Tabungan Bersama menggunakan tabel `savings_entries` dari Migration 008.
-- =============================================================================

-- 1. Tabel Rundown Acara (wedding_rundowns)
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
  ON public.wedding_rundowns FOR SELECT
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_rundowns_insert_member" ON public.wedding_rundowns;
CREATE POLICY "wedding_rundowns_insert_member"
  ON public.wedding_rundowns FOR INSERT
  TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_rundowns_update_member" ON public.wedding_rundowns;
CREATE POLICY "wedding_rundowns_update_member"
  ON public.wedding_rundowns FOR UPDATE
  TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_rundowns_delete_member" ON public.wedding_rundowns;
CREATE POLICY "wedding_rundowns_delete_member"
  ON public.wedding_rundowns FOR DELETE
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

-- 2. Tabel Dokumen KUA & Legal (kua_documents)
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
  ON public.kua_documents FOR SELECT
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "kua_documents_insert_member" ON public.kua_documents;
CREATE POLICY "kua_documents_insert_member"
  ON public.kua_documents FOR INSERT
  TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "kua_documents_update_member" ON public.kua_documents;
CREATE POLICY "kua_documents_update_member"
  ON public.kua_documents FOR UPDATE
  TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "kua_documents_delete_member" ON public.kua_documents;
CREATE POLICY "kua_documents_delete_member"
  ON public.kua_documents FOR DELETE
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

-- 3. Tabel Seserahan & Hadiah (seserahan_items)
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
  ON public.seserahan_items FOR SELECT
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "seserahan_items_insert_member" ON public.seserahan_items;
CREATE POLICY "seserahan_items_insert_member"
  ON public.seserahan_items FOR INSERT
  TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "seserahan_items_update_member" ON public.seserahan_items;
CREATE POLICY "seserahan_items_update_member"
  ON public.seserahan_items FOR UPDATE
  TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "seserahan_items_delete_member" ON public.seserahan_items;
CREATE POLICY "seserahan_items_delete_member"
  ON public.seserahan_items FOR DELETE
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

-- 4. Tabel Checklist & Timeline Persiapan (wedding_tasks)
CREATE TABLE IF NOT EXISTS public.wedding_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  phase VARCHAR(24) NOT NULL DEFAULT 'H_MINUS_6'
    CHECK (phase IN (
      'H_MINUS_12',
      'H_MINUS_9',
      'H_MINUS_6',
      'H_MINUS_3',
      'H_MINUS_1',
      'H_DAY',
      'POST_WEDDING'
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
  ON public.wedding_tasks FOR SELECT
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_tasks_insert_member" ON public.wedding_tasks;
CREATE POLICY "wedding_tasks_insert_member"
  ON public.wedding_tasks FOR INSERT
  TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_tasks_update_member" ON public.wedding_tasks;
CREATE POLICY "wedding_tasks_update_member"
  ON public.wedding_tasks FOR UPDATE
  TO authenticated
  USING (public.is_workspace_member(workspace_id))
  WITH CHECK (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "wedding_tasks_delete_member" ON public.wedding_tasks;
CREATE POLICY "wedding_tasks_delete_member"
  ON public.wedding_tasks FOR DELETE
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

-- 5. Daftarkan 4 tabel baru ke Supabase Realtime Publication secara idempoten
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
