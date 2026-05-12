// src/lib/groq.js
// Core AI client — Groq primary, Cerebras fallback.

const GROQ_API_KEY     = process.env.REACT_APP_GROQ_API_KEY;
const CEREBRAS_API_KEY = process.env.REACT_APP_CEREBRAS_API_KEY;
const GROQ_BASE_URL    = 'https://api.groq.com/openai/v1';
const CEREBRAS_BASE    = 'https://api.cerebras.ai/v1';
const GROQ_MODEL       = 'llama-3.3-70b-versatile';
const CEREBRAS_MODEL   = 'llama-3.3-70b';

// ─── Groq ─────────────────────────────────────────────────────────────────────
export async function callGroq(systemPrompt, userMessage, maxTokens = 2000) {
  if (!GROQ_API_KEY) throw new Error('REACT_APP_GROQ_API_KEY not set');

  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      max_tokens: maxTokens,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Groq error: ${res.status}`);
  }

  const data = await res.json();
  return data.choices[0].message.content.trim();
}

// ─── Cerebras (fallback) ──────────────────────────────────────────────────────
export async function callCerebras(systemPrompt, userMessage, maxTokens = 2000) {
  if (!CEREBRAS_API_KEY) throw new Error('REACT_APP_CEREBRAS_API_KEY not set');

  const res = await fetch(`${CEREBRAS_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CEREBRAS_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: CEREBRAS_MODEL,
      max_tokens: maxTokens,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Cerebras error: ${res.status}`);
  }

  const data = await res.json();
  return data.choices[0].message.content.trim();
}

// ─── Unified entry point (Groq → Cerebras fallback) ──────────────────────────
export async function callAI(systemPrompt, userMessage, maxTokens = 2000) {
  try {
    return await callGroq(systemPrompt, userMessage, maxTokens);
  } catch (err) {
    console.warn('[AI] Groq failed, trying Cerebras:', err.message);
    return await callCerebras(systemPrompt, userMessage, maxTokens);
  }
}

// ─── Utility: clean JSON from AI response ────────────────────────────────────
export function extractJSON(raw) {
  // Strip markdown code fences if present
  const cleaned = raw
    .replace(/^```(?:json)?\s*/im, '')
    .replace(/```\s*$/im, '')
    .trim();
  return JSON.parse(cleaned);
}
