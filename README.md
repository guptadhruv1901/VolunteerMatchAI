# VolunteerMatch AI
### AI-Powered Community Volunteer Matching & Coordination Platform
*Category: Technology | Duration: 4 Weeks | Team: 4–5 Members*

[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)](https://python.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Pytest](https://img.shields.io/badge/Pytest-100%25%20Passing-0A9EDC?logo=pytest&logoColor=white)](https://pytest.org/)

---

## 1. Project Overview & Problem Statement

**VolunteerMatch AI** is an intelligent, explainable community volunteering platform designed to eliminate the severe operational bottlenecks NGOs face in finding, vetting, and coordinating volunteers.

### The Problem
Traditional volunteering platforms rely on static listings and manual spreadsheet reviews. NGOs spend 14–20 hours per campaign sorting inquiries, while over 42% of volunteers drop out due to misaligned capabilities, geographical inconvenience, or schedule collisions.

### The Solution
VolunteerMatch AI decouples matching from subjective guesswork using a **two-stage architecture**:
1. **Deterministic Python Microservice:** Calculates a multi-factor compatibility score ($0 - 100$) across 7 weighted parameters.
2. **Generative AI Translation Engine:** Converts computed matrices into transparent, human-readable explanations, skill gap analyses, and learning recommendations.
3. **Conflict-Free Scheduling:** Prevents volunteers from being assigned overlapping shifts.

---

## 2. Bloom's Taxonomy Alignment Matrix

| Objective # | Objective Title | Bloom's Level | Implementation in VolunteerMatch AI |
|---|---|---|---|
| **Objective 1** | Analyze volunteer & NGO coordination requirements | **Analyze** | [requirements.md](docs/requirements.md) — User personas, stakeholder pain points, functional & non-functional requirements |
| **Objective 2** | Design volunteer matching & coordination solution | **Create** | [architecture.md](docs/architecture.md), [database-design.md](docs/database-design.md) — 13 Mongoose schemas, decoupled REST API, UI wireframes |
| **Objective 3** | Apply Python programming for volunteer matching | **Apply** | `ai-service/app/algorithms/matching_engine.py` — Sets, dictionaries, weighted scoring formulas, scikit-learn metrics |
| **Objective 4** | Apply AI & prompt engineering techniques | **Apply** | `server/services/aiService.js` — Structured prompts, match explanations, AI bio enhancer, NGO opportunity drafter |
| **Objective 5** | Develop AI-assisted volunteer coordination application | **Create** | Full-stack platform: React 19 SPA + Express API + FastAPI AI Engine + Embedded/Cloud MongoDB |
| **Objective 6** | Evaluate and improve the application | **Evaluate** | [testing-report.md](docs/testing-report.md) — Pytest suite, conflict detection validation, Vite production build |
| **Objective 7** | Demonstrate Vibe Coding & AI-assisted development practices | **Apply** | Modular scaffolding, automated test generation, Git commit trail, architectural decision records |
| **Objective 8** | Create and present a deployable solution | **Create** | `docker-compose.yml`, [deployment-guide.md](docs/deployment-guide.md), [demonstration-guide.md](docs/demonstration-guide.md), seed script with realistic demo data |

---

## 3. Technology Stack

- **Client:** React 19, Vite 6, React Router DOM v7, Axios, Lucide React icons, Recharts Data Visualizations, Framer Motion.
- **Backend Gateway:** Node.js, Express.js, Mongoose ODM, JWT Authentication, bcrypt, Socket.io, Swagger JSON docs.
- **AI Matching Engine:** Python 3, FastAPI, Pydantic v2, NumPy, Pandas, Scikit-learn, Uvicorn, Pytest.
- **AI Layer:** Google Gemini API / OpenAI API / Explainable Local Heuristic Fallback Engine.
- **Database:** MongoDB (Supports MongoDB Atlas as well as autonomous embedded MongoDB for zero-friction evaluation).

---

## 4. Project Directory Structure

```
volunteer-match-ai/
│
├── client/                     # React 19 + Vite Frontend SPA
│   ├── src/
│   │   ├── components/         # Navbar, Footer, Sidebar, MatchDetailModal
│   │   ├── context/            # AuthContext (JWT, user state, roles)
│   │   ├── layouts/            # RootLayout, DashboardLayout
│   │   ├── pages/              # Landing, About, Opportunities, NGOs, Login
│   │   │   ├── volunteer/      # Dashboard, Opportunities, Applications, Schedules, Tasks, History
│   │   │   ├── ngo/            # Dashboard, Opportunities, Applications, Candidates, Schedules
│   │   │   └── admin/          # Admin Command Center, Audit Logs
│   │   ├── services/           # Axios API client with interceptors
│   │   └── index.css           # Modern blue-and-white SaaS design system
│   ├── index.html
│   └── package.json
│
├── server/                     # Node.js + Express REST API Gateway
│   ├── config/                 # Autonomous MongoDB & Atlas connection
│   ├── controllers/            # 14 Modular REST controllers
│   ├── middleware/             # JWT Auth, RBAC, Centralized Error Handling
│   ├── models/                 # 13 Mongoose Collection Schemas
│   ├── routes/                 # Express API routes
│   ├── scripts/                # Database seed script with demo accounts
│   ├── services/               # Python client, AI service, Conflict detection
│   └── server.js               # Express application entrypoint
│
├── ai-service/                 # Python 3 FastAPI Matching Microservice
│   ├── app/
│   │   ├── algorithms/         # matching_engine.py (7-parameter weighted scorer)
│   │   ├── api/                # matching_router.py (/calculate, /recommend)
│   │   ├── schemas/            # Pydantic v2 models
│   │   └── main.py             # FastAPI app entrypoint
│   ├── tests/                  # test_matching.py (100% Pytest pass rate)
│   └── requirements.txt
│
├── docs/                       # Comprehensive Architecture & Academic Docs
│   ├── requirements.md         # Objective 1: User research & functional specs
│   ├── architecture.md         # Objective 2: Microservice & security architecture
│   ├── database-design.md      # Objective 2: ER diagram & 13 collection schemas
│   ├── blooms-taxonomy.md      # Mapping of 8 curriculum objectives
│   ├── ai-implementation.md    # Objective 3 & 4: Formula & prompt templates
│   ├── testing-report.md       # Objective 6: Pytest & QA verification
│   ├── deployment-guide.md     # Objective 8: Docker, Vercel & Render guide
│   └── demonstration-guide.md  # Step-by-step 14-step live walkthrough
│
├── docker-compose.yml          # Container configuration for all 3 tiers
├── .gitignore
└── README.md
```

---

## 5. Quick Start Guide

### Step 1: Start the Python AI Matching Engine
```powershell
cd ai-service
pip install -r requirements.txt
python -m pytest tests/              # Verify algorithm tests (4/4 passed)
uvicorn app.main:app --port 8000 --reload
```
*Microservice active at: `http://localhost:8000` (Interactive Swagger docs: `http://localhost:8000/docs`)*

### Step 2: Start the Backend Gateway & Seed Data
```powershell
cd server
npm install
node scripts/seed.js                 # Seeds demo accounts into database
npm start
```
*API Gateway active at: `http://localhost:5000` (API Docs: `http://localhost:5000/api/docs`)*

### Step 3: Start the React Frontend
```powershell
cd client
npm install
npm run dev
```
*Web application active at: `http://localhost:3000`*

---

## 6. Pre-Configured Demo Credentials

Use these pre-seeded accounts to test all user roles. One-click buttons are also provided on the login page (`/login`):

| Role | Name | Email | Password |
|---|---|---|---|
| **Volunteer (Environmentalist)** | Rahul Sharma | `rahul.sharma@gmail.com` | `Password123!` |
| **Volunteer (Tech & Coding Mentor)** | Ananya Sen | `ananya.sen@gmail.com` | `Password123!` |
| **Volunteer (Nutrition & Health)** | Aisha Patel | `aisha.patel@gmail.com` | `Password123!` |
| **NGO (Environmental Conservation)** | Green Earth Alliance | `contact@greenearth.org` | `Password123!` |
| **NGO (Education & Literacy)** | Hope Children Education | `admin@hopechildren.org` | `Password123!` |
| **Platform Administrator** | Sarah Jenkins | `admin@volunteermatch.ai` | `Password123!` |

---

## 7. Flagship Feature: AI Match Intelligence Dashboard (`/match-intelligence`)

Access the flagship AI Match Intelligence Dashboard directly at `http://localhost:3000/match-intelligence`:
- **Overview KPIs:** Real-time metrics on matching operations, high/med/low fit distribution, and conversion rates.
- **Recharts Radar & Bar Visualizations:** Multi-vector compatibility profiles.
- **Explainable AI Breakdown:** Parameter table showing exact contributions of Skills (30%), Interest (20%), Availability (15%), Experience (10%), Location (10%), Mode (10%), and Preferences (5%).
- **Skill Gap Intelligence:** Identifies matched skills, missing mandatory skills, and AI learning pathways.
- **Multi-Candidate Comparison Tool:** Compares top candidates side-by-side for an NGO opportunity.
- **Recommendation Feedback Loop:** Real-time shortlisting and approval actions.

---

## 8. Verification & Test Execution

Run the complete automated test suite:
```powershell
# Run Python matching algorithm tests
cd ai-service
python -m pytest tests/

# Test Client build
cd ../client
npm run build
```

---

## 9. Academic License & Acknowledgments
Developed for academic demonstration and real-world social impact coordination. Licensed under the MIT License.
