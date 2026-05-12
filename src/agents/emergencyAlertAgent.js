// src/agents/emergencyAlertAgent.js
// Hourly spike-detection agent: news → AI → Supabase emergency_alerts.

import { fetchTechNews, buildNewsSummary } from '../lib/newsApi';
import { callAI, extractJSON } from '../lib/groq';
import supabase from '../lib/supabase';
import { getLatestTrendRun } from './trendRadarAgent';

// ─── System prompt ────────────────────────────────────────────────────────────
const SPIKE_SYSTEM = `You are an AI market-spike detector for TechU Innovation Labs.
Analyse the tech news headlines and identify SUDDEN skill-demand spikes.
A spike = a skill/technology mentioned repeatedly in recent news that signals urgent upskilling demand.

TechU's 3 courses: data-science (Python/ML/AI), full-stack (React/Node/JS), ui-ux (Figma/Design).

Return ONLY valid JSON (no markdown):
{
  "spikesDetected": [
    {
      "skillName": "string",
      "spikePercentage": 340,
      "evidence": ["news headline 1", "news headline 2"],
      "urgency": "critical|high|medium",
      "affectedCourse": "data-science|full-stack|ui-ux|all",
      "recommendation": "1-2 sentence action recommendation for TechU"
    }
  ]
}
Return empty array if no genuine spikes detected. Only flag REAL spikes (not gradual trends).
Maximum 3 spikes per run. Be selective and specific.`;

// ─── runEmergencyCheck ───────────────────────────────────────────────────────
/**
 * Detect sudden skill spikes. Saves alerts to Supabase if found.
 * @param {function} onNewAlerts - callback(alerts[]) when spikes detected
 * @returns { spikesDetected: [...], savedCount: number }
 */
export async function runEmergencyCheck(onNewAlerts = () => {}) {
  let articles = [];
  try {
    articles = await fetchTechNews();
  } catch (err) {
    console.warn('[EmergencyAlert] News fetch failed:', err.message);
    return { spikesDetected: [], savedCount: 0 };
  }

  if (articles.length === 0) {
    return { spikesDetected: [], savedCount: 0 };
  }

  // Get baseline from last trend run for context
  let baselineContext = '';
  try {
    const latest = await getLatestTrendRun();
    if (latest?.topTrendingSkills?.length) {
      const topNames = latest.topTrendingSkills.slice(0, 5).map(s => s.skillName).join(', ');
      baselineContext = `\nBaseline established skills (already tracked): ${topNames}`;
    }
  } catch (_) { /* ignore */ }

  const summary = buildNewsSummary(articles, 40);

  let result = { spikesDetected: [] };
  try {
    const raw = await callAI(
      SPIKE_SYSTEM,
      `Analyse for sudden spikes:\n${baselineContext}\n\nRecent news:\n${summary}`,
      800
    );
    const parsed = extractJSON(raw);
    if (parsed?.spikesDetected) result = parsed;
  } catch (aiErr) {
    console.warn('[EmergencyAlert] AI failed:', aiErr.message);
    return { spikesDetected: [], savedCount: 0 };
  }

  const spikes = result.spikesDetected || [];
  let savedCount = 0;

  if (spikes.length > 0) {
    // Save each spike to Supabase
    for (const spike of spikes) {
      try {
        const { error } = await supabase.from('emergency_alerts').insert([{
          skill_name:        spike.skillName,
          spike_percentage:  spike.spikePercentage || 0,
          evidence:          spike.evidence || [],
          urgency:           spike.urgency || 'medium',
          affected_course:   spike.affectedCourse || 'all',
          recommendation:    spike.recommendation || '',
          status:            'pending',
          detected_at:       new Date().toISOString(),
        }]);
        if (!error) savedCount++;
      } catch (dbErr) {
        console.warn('[EmergencyAlert] Insert failed:', dbErr.message);
      }
    }

    // Log agent run
    await supabase.from('agent_logs').insert([{
      agent_name:     'emergency_alert',
      status:         'alert',
      output_summary: `${spikes.length} spike(s) detected: ${spikes.map(s => s.skillName).join(', ')}`,
    }]).then(() => {}).catch(() => {});

    // Browser notification (if permission granted)
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('⚡ TechU Alert', {
        body: `New spike detected: ${spikes[0].skillName} +${spikes[0].spikePercentage}%`,
        icon: '/favicon.ico',
      });
    }

    onNewAlerts(spikes);
  } else {
    // Log clean run
    await supabase.from('agent_logs').insert([{
      agent_name:     'emergency_alert',
      status:         'success',
      output_summary: 'No spikes detected. Market stable.',
    }]).then(() => {}).catch(() => {});
  }

  return { spikesDetected: spikes, savedCount };
}

// ─── getActiveAlerts ─────────────────────────────────────────────────────────
/**
 * Fetch pending alerts from Supabase.
 */
export async function getActiveAlerts() {
  try {
    const { data, error } = await supabase
      .from('emergency_alerts')
      .select('*')
      .eq('status', 'pending')
      .order('detected_at', { ascending: false });

    if (error) return [];
    return (data || []).map(row => ({
      id:              row.id,
      skillName:       row.skill_name,
      spikePercentage: row.spike_percentage,
      evidence:        row.evidence || [],
      urgency:         row.urgency,
      affectedCourse:  row.affected_course,
      recommendation:  row.recommendation,
      status:          row.status,
      detectedAt:      row.detected_at,
    }));
  } catch (err) {
    console.warn('[getActiveAlerts]', err.message);
    return [];
  }
}

// ─── getAlertHistory ─────────────────────────────────────────────────────────
/**
 * Fetch approved/rejected alert history.
 */
export async function getAlertHistory(limit = 30) {
  try {
    const { data, error } = await supabase
      .from('emergency_alerts')
      .select('*')
      .neq('status', 'pending')
      .order('detected_at', { ascending: false })
      .limit(limit);

    if (error) return [];
    return (data || []).map(row => ({
      id:             row.id,
      skillName:      row.skill_name,
      urgency:        row.urgency,
      affectedCourse: row.affected_course,
      status:         row.status,
      detectedAt:     row.detected_at,
    }));
  } catch (err) {
    console.warn('[getAlertHistory]', err.message);
    return [];
  }
}

// ─── updateAlertStatus ───────────────────────────────────────────────────────
/**
 * Approve or reject an alert.
 */
export async function updateAlertStatus(alertId, status) {
  try {
    const { error } = await supabase
      .from('emergency_alerts')
      .update({ status, resolved_at: new Date().toISOString() })
      .eq('id', alertId);
    return !error;
  } catch (err) {
    console.warn('[updateAlertStatus]', err.message);
    return false;
  }
}
