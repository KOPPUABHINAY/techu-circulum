# TechU Innovation Labs — Agent Instructions

## Project: TechU Innovation Labs Platform
## Phase: 1 — React Frontend Foundation

### Tech Stack
- React 18 (CRA)
- react-router-dom v6
- framer-motion
- lucide-react
- recharts
- date-fns
- react-hot-toast
- @supabase/supabase-js (Phase 2)

### Design System
- ALL colors MUST come from CSS variables in src/styles/globals.css
- NO Tailwind, NO Bootstrap, NO Material UI
- Fonts: Syne (headings), DM Sans (body), JetBrains Mono (code)
- Brand primary: #AC3785 (magenta)
- Background: #0A0E1A

### Admin Credentials
- Email: admin@techu.in
- Password: TechU@SuperAdmin2024

### Key Architecture Decisions
- Protected routes check localStorage key: techu_admin_session
- Enrollments stored in: techu_enrollments (array)
- Course start dates stored in: techu_start_date_{courseId}
- All API keys in .env (REACT_APP_ prefix)

### Phase 2 Plans
- Connect Supabase for enrollments and user management
- Implement Groq/Cerebras AI calls for Trend Radar
- Add news API integration for Emergency Alerts
