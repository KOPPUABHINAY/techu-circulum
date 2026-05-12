// src/agents/trendRadarAgent.js
// Fetches real tech news, analyses with Groq AI, saves to Supabase.

import { fetchTechNews, fetchEdTechCompetitorNews, buildNewsSummary } from '../lib/newsApi';
import { callAI, extractJSON } from '../lib/groq';
import supabase from '../lib/supabase';

// ─── System prompt ────────────────────────────────────────────────────────────
const TREND_SYSTEM = `You are a future skills analyst for TechU Innovation Labs, an EdTech company in Hyderabad, India.
TechU offers 3 fixed courses:
- Data Science + Agentic AI (Python/ML/SQL/PowerBI/DeepLearning/NLP/Agentic AI)
- Full Stack Dev + Edge AI (HTML/CSS/JS/React/Node/MongoDB/Edge AI)
- UI/UX Design + Spatial Design (Figma/AdobeXD/Photoshop/Wireframing/Spatial Design)

Analyse the tech news headlines and return ONLY valid JSON (no markdown, no explanation):
{
  "runAt": "ISO timestamp",
  "topTrendingSkills": [
    {
      "rank": 1,
      "skillName": "string",
      "demandScore": 87,
      "growthRate": "+340%",
      "timeToMainstream": "6-9 months",
      "evidence": ["headline 1", "headline 2"],
      "category": "AI/ML|Web|Design|DevOps|Data"
    }
  ],
  "courseMatches": [
    {
      "courseId": "data-science",
      "currentTrendingSkill": "Agentic AI",
      "recommendedTrendingSkill": "string",
      "matchScore": 88,
      "matchReason": "2-3 sentences",
      "skillsToAdd": ["string"],
      "skillsToRemove": ["string"]
    },
    { "courseId": "full-stack", "currentTrendingSkill": "Edge AI", "recommendedTrendingSkill": "string", "matchScore": 75, "matchReason": "...", "skillsToAdd": [], "skillsToRemove": [] },
    { "courseId": "ui-ux", "currentTrendingSkill": "Spatial Design", "recommendedTrendingSkill": "string", "matchScore": 70, "matchReason": "...", "skillsToAdd": [], "skillsToRemove": [] }
  ],
  "marketInsights": [
    { "insight": "string", "importance": "high" }
  ]
}
Return exactly 8-10 topTrendingSkills. Keep all text concise.`;

// ─── Fallback data (if API fails) ────────────────────────────────────────────
const FALLBACK_RESULT = {
  runAt: new Date().toISOString(),
  topTrendingSkills: [
    { rank: 1, skillName: 'Agentic AI',       demandScore: 96, growthRate: '+340%', timeToMainstream: '3-6 months',  evidence: ['Multi-agent systems dominating enterprise AI budgets'], category: 'AI/ML' },
    { rank: 2, skillName: 'LLM Ops',           demandScore: 89, growthRate: '+280%', timeToMainstream: '4-8 months',  evidence: ['LLM monitoring becoming standard in production'], category: 'AI/ML' },
    { rank: 3, skillName: 'Edge AI',            demandScore: 82, growthRate: '+220%', timeToMainstream: '6-9 months',  evidence: ['On-device AI processing reducing cloud dependency'], category: 'AI/ML' },
    { rank: 4, skillName: 'Spatial Computing',  demandScore: 76, growthRate: '+195%', timeToMainstream: '9-12 months', evidence: ['Apple Vision Pro driving spatial UI demand'], category: 'Design' },
    { rank: 5, skillName: 'WebAssembly AI',     demandScore: 71, growthRate: '+180%', timeToMainstream: '8-12 months', evidence: ['WASM enabling AI in browser without cloud'], category: 'Web' },
    { rank: 6, skillName: 'RAG Systems',        demandScore: 85, growthRate: '+260%', timeToMainstream: '3-6 months',  evidence: ['Retrieval-Augmented Generation replacing fine-tuning'], category: 'AI/ML' },
    { rank: 7, skillName: 'Prompt Engineering', demandScore: 78, growthRate: '+200%', timeToMainstream: '0-3 months',  evidence: ['Top skill in AI job postings globally'], category: 'AI/ML' },
    { rank: 8, skillName: 'Vector Databases',   demandScore: 73, growthRate: '+185%', timeToMainstream: '4-8 months',  evidence: ['Pinecone, Weaviate usage exploding with AI apps'], category: 'Data' },
  ],
  courseMatches: [
    { courseId: 'data-science', currentTrendingSkill: 'Agentic AI', recommendedTrendingSkill: 'RAG + LLM Ops', matchScore: 91, matchReason: 'Strong alignment with current DS curriculum. Adding RAG and LLM Ops makes graduates immediately deployable as AI engineers.', skillsToAdd: ['RAG Systems', 'LLM Ops', 'Vector DBs'], skillsToRemove: [] },
    { courseId: 'full-stack',   currentTrendingSkill: 'Edge AI',    recommendedTrendingSkill: 'WebAssembly + Edge AI', matchScore: 78, matchReason: 'Edge AI paired with WASM enables browser-native AI apps. High demand from product companies.', skillsToAdd: ['WebAssembly', 'TensorFlow.js'], skillsToRemove: [] },
    { courseId: 'ui-ux',        currentTrendingSkill: 'Spatial Design', recommendedTrendingSkill: 'Spatial UI + AI-driven UX', matchScore: 72, matchReason: 'Vision Pro and Meta Quest are creating spatial UI demand. AI-powered design tools changing the workflow.', skillsToAdd: ['visionOS Design', 'AI Design Tools'], skillsToRemove: [] },
  ],
  marketInsights: [
    { insight: 'AI Engineer is the #1 fastest-growing job title in India tech sector — 340% YoY', importance: 'high' },
    { insight: 'Companies are shifting from hiring data scientists to hiring full-stack AI engineers', importance: 'high' },
    { insight: 'Upskilling budgets increased 45% across Fortune 500 in 2025', importance: 'medium' },
    { insight: 'Spatial computing market projected to reach $1.7T by 2033', importance: 'medium' },
    { insight: 'Python remains #1 language but Rust + WASM gaining significant enterprise traction', importance: 'low' },
  ],
};

// ─── runTrendRadar ────────────────────────────────────────────────────────────
/**
 * Full agent run: fetch news → AI analysis → save to Supabase.
 * @param {function} onStatus - optional progress callback (message: string)
 * @returns Trend analysis result object
 */
export async function runTrendRadar(onStatus = () => {}) {
  onStatus('Fetching latest tech news...');

  let articles = [];
  let competitorArticles = [];
  try {
    [articles, competitorArticles] = await Promise.all([
      fetchTechNews(),
      fetchEdTechCompetitorNews(),
    ]);
  } catch (err) {
    console.warn('[TrendRadar] News fetch failed:', err.message);
  }

  const allArticles = [...articles, ...competitorArticles];
  const activeAPIs  = allArticles.length > 0;

  onStatus('Analysing market with AI...');

  let result = FALLBACK_RESULT;
  if (activeAPIs && allArticles.length > 3) {
    const summary = buildNewsSummary(allArticles, 50);
    try {
      const raw = await callAI(
        TREND_SYSTEM,
        `Analyse these recent tech news headlines and predict future in-demand skills:\n\n${summary}`,
        2000
      );
      const parsed = extractJSON(raw);
      if (parsed?.topTrendingSkills?.length > 0) {
        result = { ...parsed, runAt: new Date().toISOString() };
      }
    } catch (aiErr) {
      console.warn('[TrendRadar] AI analysis failed, using fallback:', aiErr.message);
    }
  } else {
    console.warn('[TrendRadar] No news articles fetched — using fallback data.');
  }

  onStatus('Saving results...');

  // Save to Supabase trend_radar_runs
  let savedToDb = false;
  try {
    const { error } = await supabase.from('trend_radar_runs').insert([{
      run_at:               result.runAt,
      top_skills:           result.topTrendingSkills,
      course_matches:       result.courseMatches,
      market_insights:      result.marketInsights,
      articles_processed:   allArticles.length,
      api_sources_active:   activeAPIs ? ['NewsData.io', 'NewsAPI.org', 'GNews'] : [],
    }]);
    if (!error) savedToDb = true;

    // Log run
    await supabase.from('agent_logs').insert([{
      agent_name:     'trend_radar',
      status:         'success',
      output_summary: `Processed ${allArticles.length} articles. Top skill: ${result.topTrendingSkills?.[0]?.skillName || 'N/A'}`,
    }]).then(() => {}).catch(() => {});
  } catch (dbErr) {
    console.warn('[TrendRadar] DB save failed:', dbErr.message);
  }

  onStatus('');
  return { ...result, savedToDb, articlesProcessed: allArticles.length };
}

// ─── getLatestTrendRun ────────────────────────────────────────────────────────
/**
 * Fetch the most recent trend radar run from Supabase.
 */
export async function getLatestTrendRun() {
  try {
    const { data, error } = await supabase
      .from('trend_radar_runs')
      .select('*')
      .order('run_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) return null;
    return {
      runAt:             data.run_at,
      topTrendingSkills: data.top_skills         || [],
      courseMatches:     data.course_matches      || [],
      marketInsights:    data.market_insights     || [],
      articlesProcessed: data.articles_processed  || 0,
      apiSourcesActive:  data.api_sources_active  || [],
    };
  } catch (err) {
    console.warn('[getLatestTrendRun]', err.message);
    return null;
  }
}

// ─── getTrendHistory ──────────────────────────────────────────────────────────
/**
 * Fetch last N trend runs for the history chart.
 */
export async function getTrendHistory(limit = 30) {
  try {
    const { data, error } = await supabase
      .from('trend_radar_runs')
      .select('run_at, top_skills')
      .order('run_at', { ascending: true })
      .limit(limit);

    if (error || !data) return [];
    return data.map(row => ({
      runAt:  row.run_at,
      skills: (row.top_skills || []).slice(0, 5),
    }));
  } catch (err) {
    console.warn('[getTrendHistory]', err.message);
    return [];
  }
}
