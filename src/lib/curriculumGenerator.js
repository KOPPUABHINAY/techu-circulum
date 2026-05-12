// src/lib/curriculumGenerator.js
// Generates a 24-week AI-enhanced curriculum via Groq and saves to Supabase.

import { callAI, extractJSON } from './groq';
import supabase from './supabase';
import { COURSES } from '../config';

// ─── Fixed module structure per course ───────────────────────────────────────
const FIXED_STRUCTURE = {
  'data-science': {
    fixed: ['Python Core & Advanced', 'Data Analysis', 'Statistics', 'SQL & Power BI', 'Machine Learning', 'Deep Learning', 'NLP', 'Neural Networks', 'Generative AI'],
    weeks: 18,
  },
  'full-stack': {
    fixed: ['HTML & CSS Mastery', 'JavaScript ES6+', 'React & Redux', 'Node.js & Express', 'MongoDB', 'REST APIs', 'Git & GitHub', 'Docker Basics', 'Testing & Quality'],
    weeks: 18,
  },
  'ui-ux': {
    fixed: ['Design Fundamentals', 'Figma Mastery', 'User Research', 'Wireframing', 'Prototyping', 'Adobe XD', 'Design Systems', 'Portfolio Building', 'Mobile UX'],
    weeks: 18,
  },
};

const SYSTEM_PROMPT = `You are a curriculum designer for TechU Innovation Labs.
Generate a 6-week trending skills curriculum as compact JSON. Return ONLY valid JSON, no markdown, no extra text.

Output this exact structure (6 items in the trendingWeeks array):
{
  "trendingWeeks": [
    {
      "weekNumber": 19,
      "weekTopic": "Topic Name",
      "moduleArea": "Module Name",
      "morning": "Morning class description (1 sentence)",
      "afternoon": "Afternoon practice description (1 sentence)",
      "quiz": "Quiz topic name",
      "grandTest": false
    }
  ]
}

Rules:
- Exactly 6 objects (weekNumber 19 to 24)
- Week 21 and 24: set grandTest to true
- Week 24 topic must be "Final Grand Test & Graduation"
- Keep ALL text fields SHORT (under 12 words each)
- No nested objects, no arrays inside objects — flat structure only`;

/**
 * Generate the trending-skills portion of the curriculum using Groq AI.
 * Saves full 24-week data to Supabase.
 *
 * @param {string} courseId       - e.g. 'data-science'
 * @param {string} trendingSkill  - e.g. 'Agentic AI'
 * @param {Date}   startDate      - Course start date
 * @returns {object} { weeks: [...], savedToDb: boolean }
 */
export async function generateCurriculum(courseId, trendingSkill, startDate) {
  const course = COURSES.find(c => c.id === courseId);
  if (!course) throw new Error(`Unknown course: ${courseId}`);

  const structure = FIXED_STRUCTURE[courseId];

  const userMessage = `Generate 6 weeks (19-24) of COMPACT trending skill curriculum for "${course.combinedTitle}".
Trending skill: "${trendingSkill}"
Already covered (weeks 1-18): ${structure.fixed.join(', ')}
Modules to cover: ${course.trendingModules.join(' → ')}
Return 6 week objects with weekNumber 19-24. Be concise.`;

  const raw = await callAI(SYSTEM_PROMPT, userMessage, 1500);
  const { trendingWeeks: rawWeeks } = extractJSON(raw);

  if (!rawWeeks || rawWeeks.length < 1) {
    throw new Error('AI returned incomplete curriculum. Please try again.');
  }

  // Map compact AI format → WeekCard-compatible format
  const trendingWeeks = rawWeeks.map((w, i) => ({
    week: w.weekNumber || (19 + i),
    topic: w.weekTopic || `${trendingSkill} Week ${i + 1}`,
    module: w.moduleArea || trendingSkill,
    morning: w.morning || `Learn ${trendingSkill} fundamentals and applications`,
    afternoon: w.afternoon || `Build a hands-on project using ${trendingSkill}`,
    quiz: w.quiz || `${trendingSkill} concepts quiz`,
    grandTest: w.grandTest || false,
    aiGenerated: true,
  }));

  // Pad to 6 weeks if AI returned fewer
  while (trendingWeeks.length < 6) {
    const i = trendingWeeks.length;
    trendingWeeks.push({
      week: 19 + i,
      topic: i === 5 ? 'Final Grand Test & Graduation' : `${trendingSkill} Advanced ${i + 1}`,
      module: trendingSkill,
      morning: `Advanced ${trendingSkill} techniques and best practices`,
      afternoon: `Capstone project: end-to-end ${trendingSkill} implementation`,
      quiz: i === 5 ? '' : `${trendingSkill} advanced quiz`,
      grandTest: i === 2 || i === 5,
      aiGenerated: true,
    });
  }

  // Merge with static fixed-weeks structure
  const { getCurriculumWeeks } = await import('../utils/curriculum');
  const staticWeeks = getCurriculumWeeks(courseId);

  const fullCurriculumData = {
    staticWeeks: staticWeeks.slice(0, 18),
    trendingWeeks,
    trendingSkill,
    generatedAt: new Date().toISOString(),
  };

  // Calculate end date (6 months from start)
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 6);

  let savedToDb = false;
  let savedVersion = null;
  try {
    await supabase
      .from('course_curricula')
      .update({ is_current: false })
      .eq('course_id', courseId)
      .eq('is_current', true);

    const { data: existing } = await supabase
      .from('course_curricula')
      .select('version')
      .eq('course_id', courseId)
      .order('version', { ascending: false })
      .limit(1);

    const nextVersion = (existing?.[0]?.version || 0) + 1;
    savedVersion = nextVersion;

    const { error: insertErr } = await supabase
      .from('course_curricula')
      .insert([{
        course_id: courseId,
        version: nextVersion,
        trending_skill: trendingSkill,
        curriculum_data: fullCurriculumData,
        is_current: true,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        generated_by: 'groq_ai',
      }]);

    if (insertErr) throw insertErr;
    savedToDb = true;

    // Log to agent_logs (non-blocking, ignore failure)
    supabase.from('agent_logs').insert([{
      agent_name: 'curriculum_generator',
      status: 'success',
      output_summary: `Generated ${courseId} curriculum v${nextVersion} — trending: ${trendingSkill}`,
    }]).then(() => {}).catch(() => {});
  } catch (dbErr) {
    console.warn('[curriculumGenerator] DB save failed:', dbErr.message);
  }

  return { staticWeeks: staticWeeks.slice(0, 18), trendingWeeks, savedToDb, savedVersion };
}

/**
 * Fetch the current active curriculum from Supabase.
 * Falls back to static data from curriculum.js.
 *
 * @param {string} courseId
 * @returns {{ trendingWeeks?: Array, trendingSkill?: string, startDate?: string } | null}
 */
export async function getCurriculumFromDB(courseId) {
  try {
    const { data, error } = await supabase
      .from('course_curricula')
      .select('curriculum_data, trending_skill, start_date, end_date, version')
      .eq('course_id', courseId)
      .eq('is_current', true)
      .single();

    if (error || !data) return null;
    return {
      ...data.curriculum_data,
      trendingSkill: data.trending_skill,
      startDate: data.start_date,
      endDate: data.end_date,
      version: data.version,
    };
  } catch (err) {
    console.warn('[getCurriculumFromDB]', err.message);
    return null;
  }
}
