// src/lib/resumeParser.js
// Browser-side resume text extraction + AI analysis.
// Supports .txt, .pdf (pdfjs-dist), .docx (mammoth).

import { callAI, extractJSON } from './groq';
import { COURSES } from '../config';

// ─── Text Extraction ──────────────────────────────────────────────────────────

/**
 * Read a File object and return its plain text content.
 * Supports: .txt, .pdf, .doc/.docx
 */
export async function extractTextFromFile(file) {
  if (!file) throw new Error('No file provided');
  if (file.size > 5 * 1024 * 1024) throw new Error('File too large. Please upload a file under 5MB.');

  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'txt') {
    return await readAsText(file);
  }

  if (ext === 'pdf') {
    return await extractPDF(file);
  }

  if (ext === 'doc' || ext === 'docx') {
    return await extractDOCX(file);
  }

  throw new Error('Unsupported file format. Please upload PDF, Word (.docx), or .txt');
}

function readAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Failed to read text file.'));
    reader.readAsText(file);
  });
}

async function extractPDF(file) {
  const arrayBuffer = await file.arrayBuffer();

  // Lazy-load pdfjs to avoid bloating initial bundle
  const pdfjsLib = await import('pdfjs-dist');

  // Use CDN worker to avoid webpack worker config issues
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map(item => item.str).join(' ');
    pages.push(text);
  }

  const fullText = pages.join('\n\n').trim();
  if (!fullText) throw new Error("Couldn't extract text from PDF. Try a text-based PDF or .docx.");
  return fullText;
}

async function extractDOCX(file) {
  const arrayBuffer = await file.arrayBuffer();
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ arrayBuffer });
  if (!result.value.trim()) throw new Error("Couldn't extract text from document. Try .txt or PDF.");
  return result.value.trim();
}

// ─── AI Resume Parsing ────────────────────────────────────────────────────────

const PARSE_SYSTEM = `You are a professional resume parser. Extract information from the resume text and return ONLY a valid JSON object with no markdown, no explanation. Use this exact structure:
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "education": [{"degree": "string", "college": "string", "year": "string"}],
  "skills": ["string"],
  "projects": [{"title": "string", "description": "string", "technologies": ["string"]}],
  "experience": [{"company": "string", "role": "string", "duration": "string"}],
  "certifications": ["string"],
  "summary": "2-sentence professional summary"
}
If a field is missing from the resume, use empty array [] or empty string "". Never invent data.`;

/**
 * Use AI to parse raw resume text into structured object.
 */
export async function parseResumeWithAI(resumeText) {
  const raw = await callAI(
    PARSE_SYSTEM,
    `Parse this resume:\n\n${resumeText.slice(0, 5000)}`,
    1500
  );
  return extractJSON(raw);
}

// ─── AI Career Fit Analysis ───────────────────────────────────────────────────

const COURSES_CONTEXT = COURSES.map(c =>
  `Course ID: ${c.id}\nTitle: ${c.combinedTitle}\nSkills taught: ${[...c.fixedModules, ...c.trendingModules].join(', ')}\nCareers: ${c.careers.join(', ')}\nSalary: ${c.salaryMin} – ${c.salaryMax}`
).join('\n\n');

const FIT_SYSTEM = `You are a career advisor for TechU Innovation Labs, Hyderabad, India. 
Analyze the candidate's resume data against these 3 TechU courses:

${COURSES_CONTEXT}

Return ONLY valid JSON (no markdown, no explanation):
{
  "courses": [
    {
      "courseId": "data-science",
      "matchPercentage": 82,
      "whyThisFits": "2-3 sentences personalized to candidate skills",
      "futureRoles": ["Role 1", "Role 2", "Role 3"],
      "matchedSkills": ["skill from their resume that matches"],
      "skillGaps": ["skill they're missing"],
      "skillGapChart": [
        {"skill": "Python", "yours": 65, "required": 90},
        {"skill": "Statistics", "yours": 30, "required": 85},
        {"skill": "ML/AI", "yours": 10, "required": 90},
        {"skill": "SQL", "yours": 50, "required": 80},
        {"skill": "Agentic AI", "yours": 5, "required": 85}
      ],
      "salaryExpectation": "₹6 LPA – ₹24 LPA"
    },
    {
      "courseId": "full-stack",
      "matchPercentage": 70,
      "whyThisFits": "2-3 sentences",
      "futureRoles": ["Role 1", "Role 2", "Role 3"],
      "matchedSkills": [],
      "skillGaps": [],
      "skillGapChart": [
        {"skill": "HTML/CSS", "yours": 60, "required": 95},
        {"skill": "JavaScript", "yours": 40, "required": 90},
        {"skill": "React", "yours": 10, "required": 90},
        {"skill": "Node.js", "yours": 5, "required": 85},
        {"skill": "Edge AI", "yours": 0, "required": 80}
      ],
      "salaryExpectation": "₹5 LPA – ₹22 LPA"
    },
    {
      "courseId": "ui-ux",
      "matchPercentage": 55,
      "whyThisFits": "2-3 sentences",
      "futureRoles": ["Role 1", "Role 2", "Role 3"],
      "matchedSkills": [],
      "skillGaps": [],
      "skillGapChart": [
        {"skill": "Figma", "yours": 20, "required": 95},
        {"skill": "Research", "yours": 15, "required": 85},
        {"skill": "Prototyping", "yours": 10, "required": 90},
        {"skill": "Adobe XD", "yours": 5, "required": 80},
        {"skill": "Spatial UI", "yours": 0, "required": 85}
      ],
      "salaryExpectation": "₹4 LPA – ₹20 LPA"
    }
  ],
  "topRecommendation": "data-science",
  "personalMessage": "2-3 sentences mentioning the candidate by name, their strongest skill, and why TechU's course will transform their career."
}

IMPORTANT: matchPercentage MUST be different for each course. Base "yours" values on actual skills in the resume.`;

/**
 * Analyze career fit between a parsed resume and TechU's 3 courses.
 * @param {object} resumeData - Output from parseResumeWithAI()
 * @returns Career fit analysis with per-course match data
 */
export async function analyzeCareerFit(resumeData) {
  const candidateSummary = `
Candidate: ${resumeData.name || 'Candidate'}
Skills: ${(resumeData.skills || []).join(', ') || 'None listed'}
Education: ${(resumeData.education || []).map(e => `${e.degree} from ${e.college} (${e.year})`).join('; ') || 'Not listed'}
Projects: ${(resumeData.projects || []).map(p => `${p.title}: ${p.technologies?.join(', ')}`).join('; ') || 'None listed'}
Experience: ${(resumeData.experience || []).map(e => `${e.role} at ${e.company} (${e.duration})`).join('; ') || 'Fresher'}
Certifications: ${(resumeData.certifications || []).join(', ') || 'None'}
Summary: ${resumeData.summary || ''}
  `.trim();

  const raw = await callAI(
    FIT_SYSTEM,
    `Analyze this candidate for TechU courses:\n\n${candidateSummary}`,
    2000
  );

  return extractJSON(raw);
}
