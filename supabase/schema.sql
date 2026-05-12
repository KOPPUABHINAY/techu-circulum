-- ══════════════════════════════════════════════════════════════
-- TechU Innovation Labs — Supabase Schema v1.0
-- Run this ENTIRE file in the Supabase SQL Editor
-- Project: https://sdoxhlcfltstiluhzrjx.supabase.co
-- ══════════════════════════════════════════════════════════════

-- TABLE 1: admin_users
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  name VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES admin_users(id),
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 2: student_enrollments
CREATE TABLE IF NOT EXISTS student_enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 17 AND age <= 50),
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(255) NOT NULL,
  degree VARCHAR(50) NOT NULL,
  college_name VARCHAR(255) NOT NULL,
  passout_year INTEGER NOT NULL,
  course_id VARCHAR(50) NOT NULL,
  course_title VARCHAR(255) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days'
);

-- TABLE 3: course_curricula
CREATE TABLE IF NOT EXISTS course_curricula (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id VARCHAR(50) NOT NULL,
  version INTEGER DEFAULT 1,
  trending_skill VARCHAR(255) NOT NULL,
  curriculum_data JSONB NOT NULL,
  is_current BOOLEAN DEFAULT false,
  start_date DATE,
  end_date DATE,
  generated_by VARCHAR(50) DEFAULT 'manual',
  approved_by UUID REFERENCES admin_users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE 4: trend_radar_runs
CREATE TABLE IF NOT EXISTS trend_radar_runs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  run_at TIMESTAMPTZ DEFAULT NOW(),
  triggered_by VARCHAR(20) DEFAULT 'auto' CHECK (triggered_by IN ('auto', 'manual')),
  status VARCHAR(20) DEFAULT 'completed',
  trending_skills JSONB,
  course_matches JSONB,
  news_sources JSONB,
  raw_analysis TEXT,
  error_message TEXT
);

-- TABLE 5: emergency_alerts
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  skill_name VARCHAR(255) NOT NULL,
  spike_percentage DECIMAL(10,2),
  sources JSONB,
  analysis_text TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  decision_by UUID REFERENCES admin_users(id),
  decision_at TIMESTAMPTZ,
  detected_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days'
);

-- TABLE 6: curriculum_history
CREATE TABLE IF NOT EXISTS curriculum_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id VARCHAR(50) NOT NULL,
  version INTEGER NOT NULL,
  trending_skill VARCHAR(255),
  curriculum_data JSONB NOT NULL,
  reason VARCHAR(50) CHECK (reason IN ('scheduled', 'emergency_approved', 'manual')),
  changed_at TIMESTAMPTZ DEFAULT NOW(),
  approved_by UUID REFERENCES admin_users(id)
);

-- TABLE 7: agent_logs
CREATE TABLE IF NOT EXISTS agent_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_name VARCHAR(50) NOT NULL,
  run_at TIMESTAMPTZ DEFAULT NOW(),
  status VARCHAR(20),
  duration_ms INTEGER,
  output_summary TEXT,
  error_message TEXT
);

-- ══════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ══════════════════════════════════════════════════════════════
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_curricula ENABLE ROW LEVEL SECURITY;
ALTER TABLE trend_radar_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;

-- student_enrollments: fully open for anon (frontend-driven)
CREATE POLICY "anon_insert_enrollment" ON student_enrollments FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_select_enrollment" ON student_enrollments FOR SELECT USING (true);
CREATE POLICY "anon_update_enrollment" ON student_enrollments FOR UPDATE USING (true);
CREATE POLICY "anon_delete_enrollment" ON student_enrollments FOR DELETE USING (true);

-- admin_users: open read + update (password checked in app layer)
CREATE POLICY "anon_select_admin_users" ON admin_users FOR SELECT USING (true);
CREATE POLICY "anon_update_admin_users" ON admin_users FOR UPDATE USING (true);

-- course_curricula: public can read current; anon insert for admin ops
CREATE POLICY "public_read_curriculum" ON course_curricula FOR SELECT USING (is_current = true);
CREATE POLICY "anon_insert_curriculum" ON course_curricula FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update_curriculum" ON course_curricula FOR UPDATE USING (true);

-- trend_radar_runs: open for reads and inserts
CREATE POLICY "anon_select_trend_radar" ON trend_radar_runs FOR SELECT USING (true);
CREATE POLICY "anon_insert_trend_radar" ON trend_radar_runs FOR INSERT WITH CHECK (true);

-- emergency_alerts: open for anon ops
CREATE POLICY "anon_select_emergency_alerts" ON emergency_alerts FOR SELECT USING (true);
CREATE POLICY "anon_insert_emergency_alerts" ON emergency_alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update_emergency_alerts" ON emergency_alerts FOR UPDATE USING (true);

-- curriculum_history: read + insert
CREATE POLICY "anon_select_curriculum_history" ON curriculum_history FOR SELECT USING (true);
CREATE POLICY "anon_insert_curriculum_history" ON curriculum_history FOR INSERT WITH CHECK (true);

-- agent_logs: read + insert
CREATE POLICY "anon_select_agent_logs" ON agent_logs FOR SELECT USING (true);
CREATE POLICY "anon_insert_agent_logs" ON agent_logs FOR INSERT WITH CHECK (true);

-- ══════════════════════════════════════════════════════════════
-- SEED DATA
-- ══════════════════════════════════════════════════════════════
INSERT INTO admin_users (email, password_hash, role, name, is_active)
VALUES ('admin@techu.in', 'TechU@SuperAdmin2024', 'super_admin', 'TechU Super Admin', true)
ON CONFLICT (email) DO NOTHING;
