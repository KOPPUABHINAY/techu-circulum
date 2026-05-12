-- ═══════════════════════════════════════════════════════════════════════
-- TECHU — PHASE 4 SUPABASE TABLES
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/sdoxhlcfltstiluhzrjx/sql/new
-- ═══════════════════════════════════════════════════════════════════════

-- ─── 1. trend_radar_runs ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS trend_radar_runs (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_at              timestamptz NOT NULL DEFAULT now(),
  top_skills          jsonb,
  course_matches      jsonb,
  market_insights     jsonb,
  articles_processed  integer DEFAULT 0,
  api_sources_active  jsonb,
  created_at          timestamptz DEFAULT now()
);

ALTER TABLE trend_radar_runs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read trend_radar_runs"   ON trend_radar_runs;
DROP POLICY IF EXISTS "Public insert trend_radar_runs"  ON trend_radar_runs;

CREATE POLICY "Public read trend_radar_runs"   ON trend_radar_runs FOR SELECT USING (true);
CREATE POLICY "Public insert trend_radar_runs" ON trend_radar_runs FOR INSERT WITH CHECK (true);

-- ─── 2. emergency_alerts ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_name       text NOT NULL,
  spike_percentage integer DEFAULT 0,
  evidence         jsonb,
  urgency          text DEFAULT 'medium',
  affected_course  text DEFAULT 'all',
  recommendation   text,
  status           text DEFAULT 'pending',
  detected_at      timestamptz DEFAULT now(),
  resolved_at      timestamptz,
  created_at       timestamptz DEFAULT now()
);

ALTER TABLE emergency_alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read emergency_alerts"    ON emergency_alerts;
DROP POLICY IF EXISTS "Public insert emergency_alerts"  ON emergency_alerts;
DROP POLICY IF EXISTS "Public update emergency_alerts"  ON emergency_alerts;

CREATE POLICY "Public read emergency_alerts"   ON emergency_alerts FOR SELECT USING (true);
CREATE POLICY "Public insert emergency_alerts" ON emergency_alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update emergency_alerts" ON emergency_alerts FOR UPDATE USING (true) WITH CHECK (true);

-- ─── 3. Verify ───────────────────────────────────────────────────────
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename IN ('trend_radar_runs', 'emergency_alerts')
ORDER BY tablename, cmd;
