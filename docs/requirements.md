# VolunteerMatch AI – Requirements Specification & Analysis
**Bloom's Taxonomy Objective 1: Analyze Volunteer and NGO Coordination Requirements**  
*Level: Analyze (4 Weeks | Team: 4-5 Members)*

---

## 1. Executive Summary
VolunteerMatch AI is an intelligent community volunteer matching and coordination platform designed to bridge the operational gap between Non-Governmental Organizations (NGOs) and passionate community volunteers. By replacing slow, error-prone manual coordination with deterministic Python-based matching algorithms and explainable LLM-driven intelligence, VolunteerMatch AI optimizes volunteer placement, eliminates schedule conflicts, and enhances civic participation.

---

## 2. Problem Statement & User Research Findings

### 2.1 Problem Analysis
Traditional volunteer management platforms suffer from critical deficiencies:
1. **Inefficient Manual Discovery:** NGOs spend an average of 14–20 hours per campaign manually reviewing unstructured volunteer submissions and spreadsheets.
2. **High Attrition & Poor Fit:** Over 42% of volunteers drop out before their first shift because the opportunity does not match their real skill level, interest domain, or geographical convenience.
3. **Availability & Schedule Collisions:** Manual scheduling leads to overlapping commitments, no-shows, and double-booking of volunteers.
4. **Lack of Explainability & Transparency:** Volunteers do not understand why they are rejected or why certain opportunities are recommended, leading to disengagement.
5. **No Structured Feedback & Growth Loop:** Volunteers rarely receive structured performance feedback or skill gap insights to guide their civic development.

### 2.2 Stakeholder Ecosystem
- **Community Volunteers:** Students, working professionals, and retirees seeking flexible, impactful community service aligned with their skills and values.
- **NGO Coordinators & Community Organizers:** Operational leaders needing reliable, qualified volunteer teams with minimal administrative overhead.
- **Platform Administrators:** Governance oversight ensuring safety, verification of legitimate NGOs, and ethical recommendation auditing.

---

## 3. User Personas

### Persona A: Ananya (University Student / Aspiring Volunteer)
- **Profile:** 20 years old, Computer Science undergraduate.
- **Skills:** Basic Python, Graphic Design, Social Media Management.
- **Interests:** Environmental sustainability, STEM education for underprivileged kids.
- **Availability:** Saturday afternoons & Sunday mornings (Remote or within 10 km).
- **Pain Points:** Hard to find weekend-only opportunities; unsure if her student-level skills meet NGO requirements.

### Persona B: Vikram (NGO Program Director, "Green Earth Alliance")
- **Profile:** 38 years old, coordinates urban afforestation and cleanup drives.
- **Needs:** Needs 30 volunteers for weekend tree-planting events, requiring 5 team leads with logistical and first-aid skills.
- **Pain Points:** Receives hundreds of generic inquiries; spends days calling candidates only to find schedule conflicts; high no-show rate.

### Persona C: Admin Sarah (Platform Governance Officer)
- **Profile:** 32 years old, responsible for trust, safety, and compliance.
- **Needs:** Transparent metrics on NGO validity, volunteer satisfaction, and algorithmic fairness audits without algorithmic bias.

---

## 4. Functional Requirements (FR)

### FR-1: User Management & Authentication
- **FR-1.1:** Role-based registration and secure login for Volunteer, NGO, and Admin roles.
- **FR-1.2:** JWT-based stateless authentication with password hashing (bcrypt).
- **FR-1.3:** NGO verification workflow: Admin reviews and approves NGO registration documents before opportunity publishing.

### FR-2: Profile & Preference Management
- **FR-2.1:** Volunteers can define skills (with proficiency levels), interest categories, availability slots (days + morning/afternoon/evening), location (city/address), and preferred working mode (remote, on-site, hybrid).
- **FR-2.2:** AI Profile Enhancer: Generates professional volunteer bios and recommends skill enhancements using LLM prompt engineering.

### FR-3: Opportunity Lifecycle Management
- **FR-3.1:** NGOs can create, edit, publish, close, and archive volunteering opportunities.
- **FR-3.2:** Opportunity schemas define required skills, minimum experience, date/time schedules, volunteer capacity, category, location, and working mode.
- **FR-3.3:** AI Opportunity Drafting Assistant: Helps NGOs produce clear, comprehensive, and engaging opportunity descriptions.

### FR-4: Deterministic Python Matching Engine
- **FR-4.1:** Standalone microservice calculating compatibility scores ($0 - 100$) using deterministic weighted multi-factor scoring:
  - Skills Compatibility: 30%
  - Interest Compatibility: 20%
  - Availability Compatibility: 15%
  - Experience Compatibility: 10%
  - Location Compatibility: 10%
  - Working Mode Compatibility: 10%
  - Preference Alignment: 5%
- **FR-4.2:** Deterministic skill categorization: Matched Skills, Partially Matched Skills, and Missing Mandatory Skills.
- **FR-4.3:** Data reliability confidence score calculated separately from match compatibility.

### FR-5: AI Match Intelligence & Explainability
- **FR-5.1:** Dedicated `/match-intelligence` dashboard displaying multi-factor compatibility radar charts, score distribution, and KPI cards.
- **FR-5.2:** Explainable AI generation converting deterministic matching scores into transparent human-readable explanations.
- **FR-5.3:** Multi-candidate comparison view allowing NGOs to compare top volunteer fits side-by-side.

### FR-6: Application & Coordination Workflows
- **FR-6.1:** 1-click application submission with personal statement.
- **FR-6.2:** Status lifecycle: `Applied` $\rightarrow$ `Shortlisted` $\rightarrow$ `Approved` / `Rejected` $\rightarrow$ `Completed`.
- **FR-6.3:** Conflict-aware scheduling: Prevents assigning overlapping volunteering hours.
- **FR-6.4:** Task allocation: NGOs assign distinct tasks with due dates and monitor volunteer completion status.

### FR-7: Real-Time Notifications & History
- **FR-7.1:** In-app notifications for status transitions, task assignments, schedule updates, and high-compatibility recommendations.
- **FR-7.2:** Volunteering history log recording verified hours, completed tasks, and digital certificates of appreciation.

### FR-8: Feedback & Sentiment Analysis
- **FR-8.1:** 5-star rating system with structured textual reviews post-completion.
- **FR-8.2:** AI Sentiment Classification: Analyzes feedback to identify positive trends, complaints, and operational suggestions.

---

## 5. Non-Functional Requirements (NFR)
- **NFR-1 (Performance):** Python matching engine must score 500 volunteer-opportunity pairs in $< 1.5$ seconds. REST API latency $< 200$ ms for typical requests.
- **NFR-2 (Scalability):** Modular microservice separation allows independent scaling of AI matching workload and web traffic.
- **NFR-3 (Security & Privacy):** Passwords salted with bcrypt (10 rounds); JWT tokens stored securely; API keys isolated in backend environment variables.
- **NFR-4 (Explainability & Fairness):** AI recommendations strictly explain deterministic mathematical scores. Sensitive demographics (age, gender, ethnicity) are excluded from scoring formulas.
- **NFR-5 (Usability & Responsiveness):** Clean, professional blue-and-white SaaS interface accessible on desktop, tablet, and mobile browsers.
