// src/lib/newsApi.js
// Fetches tech news from 3 APIs in parallel and normalises results.

const NEWSDATA_KEY = process.env.REACT_APP_NEWSDATA_KEY;
const NEWSAPI_KEY  = process.env.REACT_APP_NEWSAPI_KEY;
const GNEWS_KEY    = process.env.REACT_APP_GNEWS_KEY;

// ─── Normalise article objects from each API ─────────────────────────────────
function normalise(articles, sourceLabel) {
  return (articles || []).map(a => ({
    title:       a.title        || '',
    description: a.description  || a.content || '',
    url:         a.url          || a.link     || '',
    publishedAt: a.pubDate      || a.publishedAt || a.publishedAt || new Date().toISOString(),
    source:      sourceLabel,
  })).filter(a => a.title.trim().length > 0);
}

// ─── fetchTechNews ────────────────────────────────────────────────────────────
/**
 * Hits 3 news APIs in parallel, returns a deduplicated list of articles.
 * Falls back gracefully — if all 3 fail, returns empty array.
 */
export async function fetchTechNews() {
  const requests = [
    fetch(`https://newsdata.io/api/1/news?apikey=${NEWSDATA_KEY}&q=technology+AI+skills+future+machine+learning&language=en&category=technology`)
      .then(r => r.json())
      .then(d => normalise(d.results || [], 'NewsData.io'))
      .catch(() => []),

    fetch(`https://newsapi.org/v2/top-headlines?apiKey=${NEWSAPI_KEY}&category=technology&language=en&pageSize=20`)
      .then(r => r.json())
      .then(d => normalise(d.articles || [], 'NewsAPI.org'))
      .catch(() => []),

    fetch(`https://gnews.io/api/v4/search?q=AI+skills+future+technology+software+developer&token=${GNEWS_KEY}&lang=en&max=20&sortby=publishedAt`)
      .then(r => r.json())
      .then(d => normalise(d.articles || [], 'GNews'))
      .catch(() => []),
  ];

  const results = await Promise.allSettled(requests);
  const all = results.flatMap(r => r.status === 'fulfilled' ? r.value : []);

  // Deduplicate by title prefix
  const seen = new Set();
  return all.filter(a => {
    const key = a.title.slice(0, 40).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ─── fetchEdTechCompetitorNews ────────────────────────────────────────────────
/**
 * Returns news about competitor EdTech platforms launching new courses.
 */
export async function fetchEdTechCompetitorNews() {
  const query = 'upGrad Scaler BYJU Coursera Simplilearn new course launched AI skills';
  const requests = [
    fetch(`https://newsdata.io/api/1/news?apikey=${NEWSDATA_KEY}&q=${encodeURIComponent(query)}&language=en`)
      .then(r => r.json())
      .then(d => normalise(d.results || [], 'NewsData.io (Competitors)'))
      .catch(() => []),

    fetch(`https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&token=${GNEWS_KEY}&lang=en&max=10`)
      .then(r => r.json())
      .then(d => normalise(d.articles || [], 'GNews (Competitors)'))
      .catch(() => []),
  ];

  const results = await Promise.allSettled(requests);
  return results.flatMap(r => r.status === 'fulfilled' ? r.value : []);
}

// ─── buildNewsSummary ─────────────────────────────────────────────────────────
/**
 * Condense articles into a short text block suitable for an AI prompt.
 * Keeps the first 60 articles, 120 chars each.
 */
export function buildNewsSummary(articles, maxItems = 60) {
  return articles
    .slice(0, maxItems)
    .map((a, i) => `${i + 1}. [${a.source}] ${a.title}. ${a.description.slice(0, 120)}`)
    .join('\n');
}
