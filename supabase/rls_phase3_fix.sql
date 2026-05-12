-- ═══════════════════════════════════════════════════════════════════════════════
-- TECHU — PHASE 3 RLS POLICY FIX
-- Run this in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/sdoxhlcfltstiluhzrjx/sql/new
-- ═══════════════════════════════════════════════════════════════════════════════
-- Fixes 401/406 errors when the admin generates curricula via the anon key.
-- TechU uses custom admin auth (admin_users table) — not Supabase Auth —
-- so all requests arrive with the anon key. We apply permissive public policies
-- for admin-managed tables (course_curricula, agent_logs) and restrict
-- destructive operations at the application layer (isAdmin check in React).
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── 1. course_curricula ─────────────────────────────────────────────────────
-- Public can read curricula (students view the curriculum page)
-- Public can insert/update (admin generates via Groq — uses anon key)

DROP POLICY IF EXISTS "Public read course_curricula"  ON course_curricula;
DROP POLICY IF EXISTS "Public insert course_curricula" ON course_curricula;
DROP POLICY IF EXISTS "Public update course_curricula" ON course_curricula;

CREATE POLICY "Public read course_curricula"
  ON course_curricula FOR SELECT
  USING (true);

CREATE POLICY "Public insert course_curricula"
  ON course_curricula FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public update course_curricula"
  ON course_curricula FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public delete course_curricula"
  ON course_curricula FOR DELETE
  USING (true);


-- ─── 2. agent_logs ───────────────────────────────────────────────────────────
-- Admin portal logs AI agent activity — must be writable via anon key

DROP POLICY IF EXISTS "Public read agent_logs"   ON agent_logs;
DROP POLICY IF EXISTS "Public insert agent_logs"  ON agent_logs;

CREATE POLICY "Public read agent_logs"
  ON agent_logs FOR SELECT
  USING (true);

CREATE POLICY "Public insert agent_logs"
  ON agent_logs FOR INSERT
  WITH CHECK (true);


-- ─── 3. curriculum_history ────────────────────────────────────────────────────
-- Curriculum version history — read/write by anon (admin controlled in app)

DROP POLICY IF EXISTS "Public read curriculum_history"   ON curriculum_history;
DROP POLICY IF EXISTS "Public insert curriculum_history"  ON curriculum_history;

CREATE POLICY "Public read curriculum_history"
  ON curriculum_history FOR SELECT
  USING (true);

CREATE POLICY "Public insert curriculum_history"
  ON curriculum_history FOR INSERT
  WITH CHECK (true);


-- ─── 4. trend_radar_runs ─────────────────────────────────────────────────────
-- Trend radar results — read/insert by anon (used by admin dashboard widgets)

DROP POLICY IF EXISTS "Public read trend_radar_runs"   ON trend_radar_runs;
DROP POLICY IF EXISTS "Public insert trend_radar_runs"  ON trend_radar_runs;

CREATE POLICY "Public read trend_radar_runs"
  ON trend_radar_runs FOR SELECT
  USING (true);

CREATE POLICY "Public insert trend_radar_runs"
  ON trend_radar_runs FOR INSERT
  WITH CHECK (true);


-- ─── 5. Verify all policies ───────────────────────────────────────────────────
SELECT
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE tablename IN ('course_curricula', 'agent_logs', 'curriculum_history', 'trend_radar_runs')
ORDER BY tablename, cmd;
