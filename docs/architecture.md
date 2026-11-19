# VolunteerMatch AI – System Architecture & Engineering Design
**Bloom's Taxonomy Objective 2: Design a Volunteer Matching and Coordination Solution**  
*Level: Create*

---

## 1. Architectural Philosophy
VolunteerMatch AI follows a modern, decoupled microservices architecture designed for maintainability, deterministic reliability, and high developer velocity. The platform separates:
1. **Interactive Client Tier:** Modern Single Page Application (SPA) built with React 19 / Vite.
2. **Business & Persistence Tier:** Node.js Express REST API handling authentication, CRUD workflows, notification queues, and authorization.
3. **AI & Matching Engine Tier:** Python 3 FastAPI microservice executing mathematical vector calculations, weighted scoring models, and scikit-learn analytics.
4. **Data Persistence Tier:** MongoDB document database ensuring flexible document modeling for volunteer profiles, rich opportunity specs, and audit trails.

---

## 2. High-Level Architecture Diagram

```
+-----------------------------------------------------------------------+
|                             USER CLIENTS                              |
|   [Volunteer Portal]       [NGO Portal]            [Admin Portal]     |
|   (React + Vite + Tailwind CSS + Framer Motion + Recharts + Lucide)   |
+-----------------------------------+-----------------------------------+
                                    | HTTPS / JSON (JWT Protected)
                                    v
+-----------------------------------------------------------------------+
|                    NODE.JS EXPRESS REST API GATEWAY                   |
|  - Auth & RBAC Middleware (JWT, bcrypt)                               |
|  - Opportunity & Application Controller                               |
|  - Scheduling & Conflict Resolution Engine                            |
|  - Task Tracking & Notification Hub                                   |
|  - Match Intelligence & Orchestration Service                         |
+-------------------+-------------------------------+-------------------+
                    |                               |
        Internal HTTP REST Calls         Mongoose ODM Queries
                    v                               v
+---------------------------------------+   +---------------------------+
|       PYTHON AI MATCHING ENGINE       |   |      MONGODB DATABASE     |
|  (FastAPI Microservice on port 8000)  |   | (Collections: Users,      |
|  - Weighted Multi-factor Calculator   |   |  VolunteerProfiles,       |
|  - Skill Gap Analyzer                 |   |  Organizations,           |
|  - Confidence Estimator               |   |  Opportunities,           |
|  - Bulk Recommendation Sorter         |   |  Applications, Matches,   |
|  - Scikit-learn TF-IDF / Vectors      |   |  Schedules, Tasks,        |
+-------------------+-------------------+   |  Feedback, AuditLogs)     |
                    |                       +---------------------------+
         LLM Orchestrator Service
                    v
+-----------------------------------------------------------------------+
|                   EXTERNAL LLM SERVICE PROVIDER                       |
|           Google Gemini API  /  OpenAI API  /  Heuristic Engine       |
+-----------------------------------------------------------------------+
```

---

## 3. Component Breakdown

### 3.1 Frontend Tier (`/client`)
- **Technology:** React, Vite, React Router DOM, Axios, Lucide React, Recharts, Framer Motion.
- **Role-Based Routing:**
  - Public routes: `/`, `/about`, `/how-it-works`, `/opportunities`, `/ngos`, `/login`, `/register`.
  - Volunteer routes: `/volunteer/dashboard`, `/volunteer/profile`, `/volunteer/opportunities`, `/volunteer/applications`, `/volunteer/schedules`, `/volunteer/tasks`, `/volunteer/history`, `/volunteer/assistant`.
  - NGO routes: `/ngo/dashboard`, `/ngo/profile`, `/ngo/opportunities`, `/ngo/applications`, `/ngo/schedules`, `/ngo/tasks`, `/ngo/assistant`.
  - Admin routes: `/admin/dashboard`, `/admin/users`, `/admin/ngos`, `/admin/audit-logs`.
  - Shared Flagship route: `/match-intelligence` (transparent deep-dive into recommendation algorithms).

### 3.2 Backend Service Tier (`/server`)
- **Technology:** Node.js, Express.js, Mongoose, JSON Web Tokens, Cors, Helmet, Dotenv.
- **Microservice Integration Client:** Node.js acts as the orchestrator. When an opportunity is viewed or an NGO requests matching candidates, the server queries candidate profiles from MongoDB and dispatches a JSON payload to the Python `/matching/recommend` or `/matching/calculate` endpoint.
- **Embedded Database Resilience:** Ships with support for MongoDB Atlas connection strings as well as an autonomous embedded MongoDB runner (`mongodb-memory-server`) to ensure zero-friction, single-command startup for evaluation and grading.

### 3.3 Python AI Matching Engine (`/ai-service`)
- **Technology:** Python 3, FastAPI, Pydantic, NumPy, Pandas, Scikit-learn, Uvicorn.
- **Design Principle:** **Determinism over Hallucination.** Match scores ($0–100$) are mathematically computed via weighted multi-factor evaluations. The LLM is never permitted to make up arbitrary match numbers.
- **Scoring Formulas:**
  $$\text{Score} = w_{\text{skill}} S_{\text{skill}} + w_{\text{int}} S_{\text{int}} + w_{\text{avail}} S_{\text{avail}} + w_{\text{exp}} S_{\text{exp}} + w_{\text{loc}} S_{\text{loc}} + w_{\text{mode}} S_{\text{mode}} + w_{\text{pref}} S_{\text{pref}}$$
  where default weights are $0.30, 0.20, 0.15, 0.10, 0.10, 0.10, 0.05$ summing to $1.0$.

---

## 4. End-to-End User Journeys

### Journey 1: Volunteer Application & Explainable Matching
1. Volunteer sets up profile with skills (`React`, `Python`, `Teaching`), availability (`Weekends`), and interests (`Education`).
2. Volunteer navigates to `/opportunities` or `/volunteer/dashboard`.
3. System invokes Python matching engine; scores are ranked.
4. Opportunity card displays **"94% Match – High Compatibility"**.
5. Volunteer clicks **"View AI Match Breakdown"**:
   - Skills Breakdown (30% weight): Matched `Teaching`, `Python`.
   - Availability Breakdown (15% weight): Weekend slots match schedule.
   - Skill Gap Intelligence: Missing optional `Curriculum Design`.
   - LLM Explanation: *"Recommended because your teaching experience and programming background align directly with the STEM Mentor role."*
6. Volunteer submits application.

### Journey 2: NGO Review, Conflict-Free Scheduling & Task Assignment
1. NGO reviews candidates on `/ngo/applications` sorted by compatibility score.
2. NGO compares top 3 applicants using the **AI Match Comparison Tool**.
3. NGO approves Candidate A.
4. NGO creates an event schedule slot for Saturday 10:00 AM - 2:00 PM.
5. Conflict Detection Algorithm checks volunteer's existing commitments; flags zero conflicts and confirms booking.
6. NGO assigns task *"Prepare introductory Python slides"* with a due date.
7. Volunteer completes task and logs hours; NGO verifies completion; digital record of civic service is generated.

---

## 5. Security & Governance Architecture
- **Stateless Authentication:** Signed JWT tokens with 7-day expiration containing user ID and role claims.
- **Role-Based Access Control (RBAC):** Middleware checks `req.user.role` against route permission policies.
- **Auditing & Fairness Engine:** All match operations log timestamps, inputs, weights, and resulting scores in `RecommendationAuditLogs` to verify algorithmic transparency and prevent demographic bias.
