// src/config.js
export const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;
export const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY;
export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
export const GROQ_MODEL = 'llama-3.3-70b-versatile';
export const CEREBRAS_API_KEY = process.env.REACT_APP_CEREBRAS_API_KEY;
export const CEREBRAS_BASE_URL = 'https://api.cerebras.ai/v1';
export const CEREBRAS_MODEL = 'llama-3.3-70b';
export const NEWSDATA_KEY = process.env.REACT_APP_NEWSDATA_KEY;
export const NEWSAPI_KEY = process.env.REACT_APP_NEWSAPI_KEY;
export const GNEWS_KEY = process.env.REACT_APP_GNEWS_KEY;

export const COURSES = [
  {
    id: 'data-science',
    title: 'Data Science',
    trendingTitle: 'Agentic AI',
    combinedTitle: 'Data Science + Agentic AI',
    slug: 'data-science-agentic-ai',
    tagline: 'Master the past, present, and future of data.',
    description: 'Learn Python, Machine Learning, SQL, Power BI and Deep Learning — combined with the explosive field of Agentic AI. Build autonomous AI systems that companies will compete to hire.',
    duration: '6 Months',
    weeks: 24,
    level: 'Beginner to Advanced',
    salaryMin: '6 LPA',
    salaryMax: '24 LPA',
    color: '#AC3785',
    gradient: 'linear-gradient(135deg, #AC3785, #7C3AED)',
    icon: 'Brain',
    badge: 'Most Popular',
    careers: ['Data Scientist', 'ML Engineer', 'AI Agent Developer', 'Data Analyst', 'AI Research Engineer'],
    tools: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Power BI', 'AutoGen', 'LangChain'],
    outcomes: [
      'Build production-ready ML models',
      'Design and deploy autonomous AI agents',
      'Analyze massive datasets with Python and SQL',
      'Create executive dashboards with Power BI',
      'Deploy models to cloud using MLOps'
    ],
    fixedModules: ['Python Core & Advanced', 'Data Analysis', 'Statistics', 'SQL & Power BI', 'Machine Learning', 'Deep Learning', 'NLP', 'Neural Networks', 'Generative AI'],
    trendingModules: ['Agentic AI Foundations', 'Building AI Agents with AutoGen', 'Multi-Agent Systems', 'LangChain & LangGraph', 'Agent Deployment & Monitoring'],
    faqs: [
      { q: 'Do I need prior coding experience?', a: 'No! We start from absolute basics — Python fundamentals, math for ML — and build up to advanced AI systems.' },
      { q: 'What is Agentic AI?', a: 'Agentic AI refers to autonomous AI systems that can plan, execute, and adapt — like GPT-4 agents that browse the web, write code, and complete tasks independently.' },
      { q: 'How are assessments structured?', a: 'Weekly Friday tests cover that week\'s topics. Every 3rd week is a Grand Test covering all material. Continuous assessment ensures mastery.' },
      { q: 'Will I get placement support?', a: 'Yes — resume review, mock interviews, LinkedIn optimization, and direct introductions to our 50+ hiring partners.' },
      { q: 'What certificate do I receive?', a: 'An industry-recognized TechU Innovation Labs certificate for Data Science + Agentic AI, verifiable on our platform.' }
    ]
  },
  {
    id: 'full-stack',
    title: 'Full Stack Web Development',
    trendingTitle: 'Edge AI',
    combinedTitle: 'Full Stack Dev + Edge AI',
    slug: 'fullstack-edge-ai',
    tagline: 'Build the apps of the future, today.',
    description: 'Master HTML, CSS, JavaScript, React, Node.js, MongoDB and Git — combined with cutting-edge Edge AI. Deploy intelligent web apps that run AI models directly in the browser.',
    duration: '6 Months',
    weeks: 24,
    level: 'Beginner to Advanced',
    salaryMin: '5 LPA',
    salaryMax: '22 LPA',
    color: '#7C3AED',
    gradient: 'linear-gradient(135deg, #7C3AED, #3B82F6)',
    icon: 'Code',
    badge: 'High Demand',
    careers: ['Full Stack Developer', 'Frontend Engineer', 'Backend Developer', 'Edge AI Developer', 'MERN Stack Developer'],
    tools: ['React', 'Node.js', 'MongoDB', 'Express', 'Docker', 'GitHub', 'TensorFlow.js', 'WebAssembly'],
    outcomes: [
      'Build complete MERN stack web applications',
      'Integrate AI models directly into web browsers',
      'Deploy apps with Docker and CI/CD pipelines',
      'Build RESTful and GraphQL APIs',
      'Create real-time apps with WebSockets'
    ],
    fixedModules: ['HTML & CSS Mastery', 'JavaScript ES6+', 'React & Redux', 'Node.js & Express', 'MongoDB', 'REST APIs', 'Git & GitHub', 'Docker Basics'],
    trendingModules: ['Edge AI Fundamentals', 'TensorFlow.js', 'On-device ML Models', 'WebAssembly AI', 'AI-Powered API Integration'],
    faqs: [
      { q: 'Do I need prior web development experience?', a: 'No! We start from HTML basics and build up to full production-grade applications with AI integration.' },
      { q: 'What is Edge AI?', a: 'Edge AI means running machine learning models directly in the browser or on-device, without a server — enabling faster, private, offline-capable AI apps.' },
      { q: 'Will I build real projects?', a: 'Absolutely — you\'ll build 5+ full projects including a social platform, e-commerce site, and an AI-powered web app.' },
      { q: 'How is Full Stack different from just Frontend?', a: 'Full Stack covers both client-side (React, HTML/CSS/JS) and server-side (Node.js, APIs, databases) development — making you twice as employable.' },
      { q: 'What salary can I expect?', a: 'Entry-level Full Stack developers in India earn ₹5–8 LPA. With Edge AI skills, you can command ₹10–22 LPA within 2–3 years.' }
    ]
  },
  {
    id: 'ui-ux',
    title: 'UI/UX Design',
    trendingTitle: 'Spatial Design',
    combinedTitle: 'UI/UX Design + Spatial Design',
    slug: 'uiux-spatial-design',
    tagline: 'Design the interface of tomorrow.',
    description: 'Learn Figma, Adobe XD, user research, wireframing and prototyping — combined with the frontier of Spatial Design for AR/VR and Apple Vision Pro.',
    duration: '6 Months',
    weeks: 24,
    level: 'Beginner to Advanced',
    salaryMin: '4 LPA',
    salaryMax: '20 LPA',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg, #AC3785, #F59E0B)',
    icon: 'Palette',
    badge: 'New Trend',
    careers: ['UI Designer', 'UX Designer', 'Spatial Designer', 'Product Designer', 'XR Designer'],
    tools: ['Figma', 'Adobe XD', 'Photoshop', 'Illustrator', 'Unity', 'Principle', 'InVision'],
    outcomes: [
      'Design pixel-perfect UI with Figma',
      'Conduct professional user research & testing',
      'Build interactive prototypes and design systems',
      'Create immersive spatial interfaces for AR/VR',
      'Build a professional design portfolio'
    ],
    fixedModules: ['Design Fundamentals', 'Figma Mastery', 'User Research', 'Wireframing', 'Prototyping', 'Adobe XD', 'Design Systems', 'Portfolio Building'],
    trendingModules: ['Spatial Design Fundamentals', 'AR/VR UI Principles', 'Apple Vision Pro UI', 'Immersive Experience Design', 'Spatial Prototyping in Unity'],
    faqs: [
      { q: 'Do I need design experience to join?', a: 'No! We start from color theory and design basics, progressing to professional Figma design and spatial UI for AR/VR.' },
      { q: 'What is Spatial Design?', a: 'Spatial Design is designing user interfaces for 3D environments — AR glasses, VR headsets, and Apple Vision Pro. It\'s the fastest growing design specialty.' },
      { q: 'Will I build a portfolio?', a: 'Yes — building your portfolio is a dedicated module. You\'ll finish with 6+ real-world case studies ready to show employers.' },
      { q: 'Do companies hire UI/UX designers?', a: 'Every tech company needs designers. Demand is growing 20% YoY, and Spatial Design experts are even rarer and more valued.' },
      { q: 'What software will I learn?', a: 'Figma (primary), Adobe XD, Photoshop, Illustrator, Unity (for AR/VR prototyping), and InVision for handoff.' }
    ]
  }
];

export const ADMIN_SUPER_ADMINS = [
  { email: 'admin@techu.in', password: 'TechU@SuperAdmin2024', role: 'super_admin', name: 'TechU Admin' }
];

export const WEEKLY_SCHEDULE = {
  monday: { morning: '9:00 AM – 11:00 AM', afternoon: '2:00 PM – 4:00 PM', evening: 'Quiz 6:00 PM – 6:30 PM' },
  tuesday: { morning: '9:00 AM – 11:00 AM', afternoon: '2:00 PM – 4:00 PM', evening: 'Quiz 6:00 PM – 6:30 PM' },
  wednesday: { morning: '9:00 AM – 11:00 AM', afternoon: '2:00 PM – 4:00 PM', evening: 'Quiz 6:00 PM – 6:30 PM' },
  thursday: { morning: '9:00 AM – 11:00 AM', afternoon: '2:00 PM – 4:00 PM', evening: 'Quiz 6:00 PM – 6:30 PM' },
  friday: { morning: 'Assessment 9:00 AM – 12:00 PM', afternoon: 'Review 2:00 PM – 4:00 PM', evening: '' },
};

export const COMPANY_INFO = {
  name: 'TechU Innovation Labs Pvt. Ltd.',
  tagline: 'Future-Ready Skills. Real-World Results.',
  mission: "Train students in tomorrow's skills TODAY — before the market demands them.",
  address: '101, Images Capital Park, Madhapur, Hyderabad - 500081, India',
  phone: '+91 90001 44281',
  email: 'info@techu.in',
  website: 'https://techu.in',
  social: {
    facebook: 'https://www.facebook.com/techutraining',
    linkedin: 'https://in.linkedin.com/company/techu-innovation-labs',
    instagram: 'https://instagram.com/techu_in',
    youtube: 'https://www.youtube.com/@TechU_In'
  }
};
