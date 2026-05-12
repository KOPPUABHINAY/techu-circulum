// src/utils/constants.js
export { COURSES, ADMIN_SUPER_ADMINS, WEEKLY_SCHEDULE, COMPANY_INFO } from '../config';

export const TESTIMONIALS = [
  { id: 1, name: 'Ravi Kumar', course: 'Data Science + Agentic AI', company: 'Amazon', role: 'ML Engineer', salary: '14 LPA', initials: 'RK', color: '#AC3785', quote: "TechU's trend radar was right. I learned Agentic AI 6 months before my company started hiring for it. Got placed at 14 LPA.", rating: 5 },
  { id: 2, name: 'Priya Sharma', course: 'Full Stack Dev + Edge AI', company: 'Infosys', role: 'Full Stack Developer', salary: '10 LPA', initials: 'PS', color: '#7C3AED', quote: "The curriculum is not just theory. Real projects, real mentors, real placements. Edge AI was something no other institute in Hyderabad teaches.", rating: 5 },
  { id: 3, name: 'Arjun Reddy', course: 'UI/UX Design + Spatial Design', company: 'Accenture', role: 'Product Designer', salary: '12 LPA', initials: 'AR', color: '#F59E0B', quote: "No other institute in Hyderabad teaches Spatial Design. TechU did. I got placed 2 months before graduation at 12 LPA.", rating: 5 }
];

export const ADMIN_NAV_ITEMS = [
  { label: 'Trend Radar', path: '/admin/trend-radar', icon: 'Radio', badge: null },
  { label: 'Emergency Alerts', path: '/admin/emergency-alerts', icon: 'AlertTriangle', badge: 3 },
  { label: 'Current Curriculum', path: '/admin/curriculum', icon: 'BookOpen', badge: null },
  { label: 'Student Details', path: '/admin/students', icon: 'Users', badge: null },
  { label: 'TechU Positives', path: '/admin/positives', icon: 'TrendingUp', badge: null },
  { label: 'TechU Improvements', path: '/admin/improvements', icon: 'TrendingDown', badge: null },
  { label: 'TechU vs Competitors', path: '/admin/competitors', icon: 'BarChart2', badge: null },
  { label: 'Admin Settings', path: '/admin/settings', icon: 'Settings', badge: null },
];
