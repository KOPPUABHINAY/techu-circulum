// src/utils/curriculum.js

const DATA_SCIENCE_WEEKS = [
  { week: 1, topic: 'Python Fundamentals', module: 'Python Core & Advanced', morning: 'Python syntax, variables, data types', afternoon: 'Hands-on: Python exercises & mini projects', quiz: 'Python basics quiz' },
  { week: 2, topic: 'Python Advanced', module: 'Python Core & Advanced', morning: 'Functions, OOP, file handling, decorators', afternoon: 'Build a CLI tool using Python OOP', quiz: 'Python advanced concepts' },
  { week: 3, topic: 'Data Analysis with Pandas', module: 'Data Analysis', morning: 'Pandas DataFrames, NumPy arrays', afternoon: 'Data cleaning & exploration project', quiz: 'Pandas operations quiz' },
  { week: 4, topic: 'Data Visualization', module: 'Data Analysis', morning: 'Matplotlib, Seaborn, Plotly charts', afternoon: 'Build interactive data dashboards', quiz: 'Visualization quiz', grandTest: true },
  { week: 5, topic: 'Statistics for ML', module: 'Statistics', morning: 'Descriptive stats, probability, distributions', afternoon: 'Statistical analysis on real datasets', quiz: 'Statistics concepts' },
  { week: 6, topic: 'SQL Fundamentals', module: 'SQL & Power BI', morning: 'SELECT, JOINs, subqueries, GROUP BY', afternoon: 'SQL queries on sample databases', quiz: 'SQL syntax quiz', grandTest: true },
  { week: 7, topic: 'SQL Advanced + Power BI', module: 'SQL & Power BI', morning: 'Window functions, CTEs, stored procedures', afternoon: 'Power BI dashboard creation', quiz: 'SQL advanced quiz' },
  { week: 8, topic: 'ML Fundamentals', module: 'Machine Learning', morning: 'ML pipeline, train/test split, overfitting', afternoon: 'Scikit-learn first ML model', quiz: 'ML concepts quiz' },
  { week: 9, topic: 'Supervised Learning I', module: 'Machine Learning', morning: 'Linear/Logistic regression, decision trees', afternoon: 'Build a prediction model from scratch', quiz: 'Supervised learning quiz', grandTest: true },
  { week: 10, topic: 'Supervised Learning II', module: 'Machine Learning', morning: 'Random Forest, SVM, XGBoost', afternoon: 'Kaggle competition submission', quiz: 'Ensemble methods quiz' },
  { week: 11, topic: 'Unsupervised Learning', module: 'Machine Learning', morning: 'K-Means, DBSCAN, PCA', afternoon: 'Customer segmentation project', quiz: 'Clustering algorithms quiz' },
  { week: 12, topic: 'Model Evaluation & MLOps', module: 'Machine Learning', morning: 'Cross-validation, hyperparameter tuning, deployment', afternoon: 'Deploy ML model to cloud API', quiz: 'MLOps concepts', grandTest: true },
  { week: 13, topic: 'Deep Learning Basics', module: 'Deep Learning', morning: 'Neural networks, activation functions, backprop', afternoon: 'Build first neural network with Keras', quiz: 'DL fundamentals quiz' },
  { week: 14, topic: 'CNNs & Computer Vision', module: 'Deep Learning', morning: 'Convolutional Neural Networks, image classification', afternoon: 'Image classification with TensorFlow', quiz: 'CNN architecture quiz' },
  { week: 15, topic: 'NLP Fundamentals', module: 'NLP', morning: 'Text preprocessing, tokenization, embeddings', afternoon: 'Sentiment analysis project', quiz: 'NLP basics quiz', grandTest: true },
  { week: 16, topic: 'NLP Advanced & LLMs', module: 'NLP', morning: 'Transformers, BERT, GPT architecture', afternoon: 'Build a text classification API', quiz: 'Transformers quiz' },
  { week: 17, topic: 'Generative AI', module: 'Generative AI', morning: 'GANs, VAEs, diffusion models, prompt engineering', afternoon: 'Generate synthetic data for ML training', quiz: 'GenAI concepts quiz' },
  { week: 18, topic: 'Generative AI APIs', module: 'Generative AI', morning: 'OpenAI API, Gemini API, Groq API integration', afternoon: 'Build a GenAI-powered application', quiz: 'API integration quiz', grandTest: true },
  { week: 19, topic: 'Agentic AI Foundations', module: 'Agentic AI Foundations', morning: 'What are AI agents, ReAct pattern, tool use', afternoon: 'Build first simple AI agent', quiz: 'Agentic AI concepts' },
  { week: 20, topic: 'AutoGen Framework', module: 'Building AI Agents with AutoGen', morning: 'AutoGen architecture, agent roles, conversations', afternoon: 'Build a coding assistant with AutoGen', quiz: 'AutoGen patterns quiz' },
  { week: 21, topic: 'Multi-Agent Systems', module: 'Multi-Agent Systems', morning: 'Agent orchestration, planning, memory systems', afternoon: 'Build a research multi-agent team', quiz: 'Multi-agent concepts', grandTest: true },
  { week: 22, topic: 'LangChain & LangGraph', module: 'LangChain & LangGraph', morning: 'LangChain chains, LangGraph state machines', afternoon: 'Build a document QA agent with LangGraph', quiz: 'LangChain quiz' },
  { week: 23, topic: 'Capstone Project', module: 'Agent Deployment & Monitoring', morning: 'Capstone planning: end-to-end AI agent system', afternoon: 'Build and present capstone project', quiz: 'Capstone review' },
  { week: 24, topic: 'Final Grand Test & Graduation', module: 'Agent Deployment & Monitoring', morning: 'Final Grand Test — all topics', afternoon: 'Graduation ceremony & career guidance', quiz: '', grandTest: true },
];

const FULL_STACK_WEEKS = [
  { week: 1, topic: 'HTML5 Fundamentals', module: 'HTML & CSS Mastery', morning: 'HTML structure, semantic tags, forms, accessibility', afternoon: 'Build a multi-page static website', quiz: 'HTML elements quiz' },
  { week: 2, topic: 'CSS3 & Modern Layouts', module: 'HTML & CSS Mastery', morning: 'Flexbox, CSS Grid, responsive design, animations', afternoon: 'Build a responsive landing page', quiz: 'CSS layout quiz' },
  { week: 3, topic: 'JavaScript ES6+', module: 'JavaScript ES6+', morning: 'Arrow functions, promises, async/await, modules', afternoon: 'Build an interactive to-do app', quiz: 'JavaScript fundamentals' },
  { week: 4, topic: 'DOM & Browser APIs', module: 'JavaScript ES6+', morning: 'DOM manipulation, events, fetch API, localStorage', afternoon: 'Build a weather app with API calls', quiz: 'DOM & API quiz', grandTest: true },
  { week: 5, topic: 'React Fundamentals', module: 'React & Redux', morning: 'JSX, components, props, state, lifecycle', afternoon: 'Convert static site to React', quiz: 'React basics quiz' },
  { week: 6, topic: 'React Advanced', module: 'React & Redux', morning: 'Hooks, Context, custom hooks, performance', afternoon: 'Build a full React SPA with routing', quiz: 'React hooks quiz', grandTest: true },
  { week: 7, topic: 'Redux & State Management', module: 'React & Redux', morning: 'Redux Toolkit, slices, async thunks', afternoon: 'Add Redux to React e-commerce project', quiz: 'Redux concepts quiz' },
  { week: 8, topic: 'Node.js Fundamentals', module: 'Node.js & Express', morning: 'Node.js runtime, npm, modules, event loop', afternoon: 'Build a CLI tool and HTTP server', quiz: 'Node.js basics quiz' },
  { week: 9, topic: 'Express.js & REST APIs', module: 'Node.js & Express', morning: 'Express routing, middleware, error handling', afternoon: 'Build a complete REST API', quiz: 'REST API design quiz', grandTest: true },
  { week: 10, topic: 'MongoDB & Mongoose', module: 'MongoDB', morning: 'NoSQL concepts, MongoDB CRUD, Mongoose ODM', afternoon: 'Build a blog backend with MongoDB', quiz: 'MongoDB operations quiz' },
  { week: 11, topic: 'Authentication & Security', module: 'REST APIs', morning: 'JWT, bcrypt, OAuth, session management', afternoon: 'Add auth to MERN stack project', quiz: 'Auth & security quiz' },
  { week: 12, topic: 'Full Stack Integration', module: 'REST APIs', morning: 'Connect React frontend to Node/Express/MongoDB', afternoon: 'Build complete MERN social platform', quiz: 'Full stack concepts', grandTest: true },
  { week: 13, topic: 'Git & GitHub Mastery', module: 'Git & GitHub', morning: 'Advanced Git: branching, rebase, CI/CD basics', afternoon: 'Setup GitHub Actions CI/CD pipeline', quiz: 'Git workflow quiz' },
  { week: 14, topic: 'Docker & Deployment', module: 'Docker Basics', morning: 'Docker containers, Docker Compose, cloud deploy', afternoon: 'Dockerize and deploy MERN app', quiz: 'Docker concepts quiz' },
  { week: 15, topic: 'Testing & Quality', module: 'Docker Basics', morning: 'Jest, React Testing Library, E2E with Playwright', afternoon: 'Write tests for MERN application', quiz: 'Testing strategies quiz', grandTest: true },
  { week: 16, topic: 'Edge AI Fundamentals', module: 'Edge AI Fundamentals', morning: 'On-device AI, WebML, Edge AI vs Cloud AI', afternoon: 'Run first ML model in browser', quiz: 'Edge AI concepts' },
  { week: 17, topic: 'TensorFlow.js', module: 'TensorFlow.js', morning: 'TensorFlow.js API, model loading, inference', afternoon: 'Build image classifier in browser', quiz: 'TF.js operations quiz' },
  { week: 18, topic: 'On-Device ML Models', module: 'On-device ML Models', morning: 'MediaPipe, ONNX Runtime Web, model optimization', afternoon: 'Real-time webcam ML detection app', quiz: 'On-device ML quiz', grandTest: true },
  { week: 19, topic: 'WebAssembly & AI', module: 'WebAssembly AI', morning: 'WASM fundamentals, AI models via WASM', afternoon: 'Port Python ML model to run in browser via WASM', quiz: 'WASM AI quiz' },
  { week: 20, topic: 'AI-Powered APIs', module: 'AI-Powered API Integration', morning: 'OpenAI, Groq, Gemini APIs in web apps', afternoon: 'Build AI-powered chatbot with React', quiz: 'AI API integration quiz' },
  { week: 21, topic: 'Real-Time Apps', module: 'AI-Powered API Integration', morning: 'WebSockets, Socket.io, real-time AI streaming', afternoon: 'Build real-time collaborative AI writing tool', quiz: 'WebSocket quiz', grandTest: true },
  { week: 22, topic: 'GraphQL & Advanced APIs', module: 'AI-Powered API Integration', morning: 'GraphQL schema, resolvers, Apollo Client', afternoon: 'Migrate REST API to GraphQL', quiz: 'GraphQL concepts quiz' },
  { week: 23, topic: 'Capstone Project', module: 'AI-Powered API Integration', morning: 'Full Stack + Edge AI capstone planning', afternoon: 'Build and present production-grade app', quiz: 'Capstone review' },
  { week: 24, topic: 'Final Grand Test & Graduation', module: 'AI-Powered API Integration', morning: 'Final Grand Test — all topics', afternoon: 'Graduation ceremony & career guidance', quiz: '', grandTest: true },
];

const UIUX_WEEKS = [
  { week: 1, topic: 'Design Fundamentals', module: 'Design Fundamentals', morning: 'Color theory, typography, grid systems, design thinking', afternoon: 'Redesign 3 real-world UI screens', quiz: 'Design principles quiz' },
  { week: 2, topic: 'Figma Basics', module: 'Figma Mastery', morning: 'Figma interface, frames, shapes, components', afternoon: 'Recreate an existing app UI in Figma', quiz: 'Figma tools quiz' },
  { week: 3, topic: 'Figma Advanced', module: 'Figma Mastery', morning: 'Auto Layout, variants, interactive components', afternoon: 'Build a design system with components', quiz: 'Figma advanced quiz' },
  { week: 4, topic: 'User Research Basics', module: 'User Research', morning: 'Research methods, interviews, surveys, personas', afternoon: 'Conduct user interviews for a real problem', quiz: 'Research methods quiz', grandTest: true },
  { week: 5, topic: 'User Research Advanced', module: 'User Research', morning: 'Usability testing, heatmaps, A/B testing', afternoon: 'Run usability testing session', quiz: 'Research analysis quiz' },
  { week: 6, topic: 'Information Architecture', module: 'Wireframing', morning: 'Site maps, user flows, card sorting', afternoon: 'Map the IA for a complex app', quiz: 'IA concepts quiz', grandTest: true },
  { week: 7, topic: 'Wireframing', module: 'Wireframing', morning: 'Lo-fi wireframes, mid-fi wireframes, sketching', afternoon: 'Wireframe a 10-screen mobile app', quiz: 'Wireframing quiz' },
  { week: 8, topic: 'Prototyping in Figma', module: 'Prototyping', morning: 'Click-through prototypes, micro-interactions', afternoon: 'Create fully interactive Figma prototype', quiz: 'Prototyping quiz' },
  { week: 9, topic: 'Adobe XD', module: 'Adobe XD', morning: 'XD interface, components, repeat grid', afternoon: 'Recreate Figma project in Adobe XD', quiz: 'Adobe XD quiz', grandTest: true },
  { week: 10, topic: 'Photoshop for UI', module: 'Adobe XD', morning: 'Photoshop basics, image editing, smart objects', afternoon: 'Create hero images for web UI project', quiz: 'Photoshop UI quiz' },
  { week: 11, topic: 'Design Systems', module: 'Design Systems', morning: 'Atomic design, tokens, component libraries', afternoon: 'Build enterprise-grade design system', quiz: 'Design systems quiz' },
  { week: 12, topic: 'Accessibility & Handoff', module: 'Design Systems', morning: 'WCAG, contrast, handoff tools, Zeplin/Figma Dev', afternoon: 'Accessibility audit and fix on existing project', quiz: 'Accessibility quiz', grandTest: true },
  { week: 13, topic: 'Mobile UX Design', module: 'Portfolio Building', morning: 'Mobile-first design, gesture patterns, iOS vs Android', afternoon: 'Design a complete mobile app from scratch', quiz: 'Mobile UX quiz' },
  { week: 14, topic: 'Web UX & Design Patterns', module: 'Portfolio Building', morning: 'UX writing, microcopy, dark patterns, good patterns', afternoon: 'Redesign a poor UX website with rationale', quiz: 'UX patterns quiz' },
  { week: 15, topic: 'Portfolio Building', module: 'Portfolio Building', morning: 'Case study writing, Behance, Dribbble, Portfolio sites', afternoon: 'Start building professional portfolio', quiz: 'Portfolio review', grandTest: true },
  { week: 16, topic: 'Spatial Design Foundations', module: 'Spatial Design Fundamentals', morning: 'What is spatial computing, 3D UI principles', afternoon: 'Analyze spatial UI examples from Apple Vision Pro', quiz: 'Spatial design concepts' },
  { week: 17, topic: 'AR/VR UI Principles', module: 'AR/VR UI Principles', morning: 'Depth, scale, gaze interaction, hand tracking UI', afternoon: 'Sketch AR/VR UI concepts for a use case', quiz: 'AR/VR UI quiz' },
  { week: 18, topic: 'Apple Vision Pro UI', module: 'Apple Vision Pro UI', morning: 'visionOS HIG, window design, ornaments, volumes', afternoon: 'Design 3 visionOS windows in Figma', quiz: 'visionOS design quiz', grandTest: true },
  { week: 19, topic: 'Immersive UX Design', module: 'Immersive Experience Design', morning: 'Spatial audio UI, haptic feedback, presence design', afternoon: 'Design immersive onboarding experience', quiz: 'Immersive UX quiz' },
  { week: 20, topic: 'Unity for Spatial Design', module: 'Spatial Prototyping in Unity', morning: 'Unity basics for designers, XR Interaction Toolkit', afternoon: 'Import Figma assets into Unity scene', quiz: 'Unity basics quiz' },
  { week: 21, topic: 'Spatial Prototyping', module: 'Spatial Prototyping in Unity', morning: 'Build interactive 3D prototype in Unity', afternoon: 'Build a complete spatial UI prototype', quiz: 'Spatial prototype review', grandTest: true },
  { week: 22, topic: 'XR Design Portfolio', module: 'Spatial Prototyping in Unity', morning: 'How to present spatial design work, case studies', afternoon: 'Complete spatial design case study', quiz: 'Portfolio case study review' },
  { week: 23, topic: 'Capstone Project', module: 'Spatial Prototyping in Unity', morning: 'End-to-end design project: research to prototype', afternoon: 'Build and present design capstone', quiz: 'Capstone review' },
  { week: 24, topic: 'Final Grand Test & Graduation', module: 'Spatial Prototyping in Unity', morning: 'Final Grand Test — all topics', afternoon: 'Graduation ceremony & portfolio showcase', quiz: '', grandTest: true },
];

const WEEK_DATA = {
  'data-science': DATA_SCIENCE_WEEKS,
  'full-stack': FULL_STACK_WEEKS,
  'ui-ux': UIUX_WEEKS,
};

const MONTH_NAMES = [
  'Foundation & Core Skills',
  'Core Mastery',
  'Advanced Concepts',
  'Trending Skills: Future Tech',
  'Integration & Projects',
  'Capstone & Graduation',
];

export function getCurriculumWeeks(courseId) {
  return WEEK_DATA[courseId] || DATA_SCIENCE_WEEKS;
}

export function getWeekStatus(weekNumber, startDate) {
  if (!startDate) return 'upcoming';
  const start = new Date(startDate);
  const weekStart = new Date(start);
  weekStart.setDate(start.getDate() + (weekNumber - 1) * 7);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);
  const now = new Date();
  if (now < weekStart) return 'upcoming';
  if (now >= weekStart && now < weekEnd) return 'ongoing';
  return 'completed';
}

export function getDayStatus(weekNumber, dayIndex, startDate) {
  if (!startDate) return 'upcoming';
  const start = new Date(startDate);
  const dayStart = new Date(start);
  dayStart.setDate(start.getDate() + (weekNumber - 1) * 7 + dayIndex);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayStart.getDate() + 1);
  const now = new Date();
  if (now < dayStart) return 'upcoming';
  if (now >= dayStart && now < dayEnd) return 'ongoing';
  return 'completed';
}

export function getMonthName(weekNumber) {
  const monthIndex = Math.floor((weekNumber - 1) / 4);
  return MONTH_NAMES[monthIndex] || 'Advanced Topics';
}

export function isGrandTestWeek(weekNumber) {
  return weekNumber % 3 === 0;
}

export function getStartDate(courseId) {
  try {
    const key = `techu_start_date_${courseId}`;
    const stored = localStorage.getItem(key);
    return stored ? new Date(stored) : null;
  } catch { return null; }
}

export function setStartDate(courseId, date) {
  const key = `techu_start_date_${courseId}`;
  localStorage.setItem(key, date.toISOString());
}

export function resetCourse(courseId) {
  const key = `techu_start_date_${courseId}`;
  localStorage.removeItem(key);
}

export function getEndDate(startDate) {
  if (!startDate) return null;
  const end = new Date(startDate);
  end.setMonth(end.getMonth() + 6);
  return end;
}

export function getDaysLeft(endDate) {
  if (!endDate) return null;
  const now = new Date();
  const diff = endDate - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getDayLabel(dayIndex) {
  return ['MON', 'TUE', 'WED', 'THU', 'FRI'][dayIndex];
}

export function isFriday(dayIndex) {
  return dayIndex === 4;
}
