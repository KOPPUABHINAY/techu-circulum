-- ═══════════════════════════════════════════════════════════════════════
-- TECHU — PHASE 5 SUPABASE TABLES
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/sdoxhlcfltstiluhzrjx/sql/new
-- ═══════════════════════════════════════════════════════════════════════

-- ─── 1. analytics_reports ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analytics_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_at timestamptz NOT NULL DEFAULT now(),
  report_type text NOT NULL, -- 'internal_analytics' or 'competitor_analysis'
  positives jsonb,
  improvements jsonb,
  kpis jsonb,
  competitors jsonb,
  techu_advantages jsonb,
  techu_disadvantages jsonb,
  comparison_matrix jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE analytics_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read analytics_reports" ON analytics_reports;
DROP POLICY IF EXISTS "Public insert analytics_reports" ON analytics_reports;

CREATE POLICY "Public read analytics_reports" ON analytics_reports FOR SELECT USING (true);
CREATE POLICY "Public insert analytics_reports" ON analytics_reports FOR INSERT WITH CHECK (true);

-- ─── Verify ───────────────────────────────────────────────────────────
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename = 'analytics_reports';
