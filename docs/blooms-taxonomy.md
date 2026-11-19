# VolunteerMatch AI – Bloom's Taxonomy Alignment & Objectives Matrix

This document maps the 8 core course objectives specified in the reference screenshots directly to their respective cognitive levels under Bloom's Revised Taxonomy, highlighting the concrete engineering artifacts and validation methods implemented in the VolunteerMatch AI platform.

---

## Bloom's Taxonomy Mapping Table

| Objective # | Objective Title | Bloom's Level | Project Component & Artifact | Validation Method |
|---|---|---|---|---|
| **Objective 1** | Analyze volunteer and NGO coordination requirements | **Analyze** | `docs/requirements.md`, Stakeholder analysis, User journey maps, Pain point catalogs | Requirements traceability matrix, stakeholder interview synthesis |
| **Objective 2** | Design a volunteer matching and coordination solution | **Create** | `docs/architecture.md`, `docs/database-design.md`, 13 Mongoose schemas, REST API specs, UI wireframes | Architectural review, schema normalization, entity-relationship diagrams |
| **Objective 3** | Apply Python programming for volunteer matching | **Apply** | `ai-service/app/algorithms/matching_engine.py`, condition logic, set algebra, weighted matrices | `pytest ai-service/tests/test_matching.py` with 100% test pass rate |
| **Objective 4** | Apply AI and prompt engineering techniques | **Apply** | `server/services/aiService.js`, prompt templates, structured JSON outputs, Gemini/OpenAI integration | Prompt regression testing, schema validation of LLM outputs |
| **Objective 5** | Develop an AI-assisted volunteer coordination application | **Create** | Full-stack platform: React 19 client + Node.js REST API + FastAPI AI Service + MongoDB | End-to-end integration across all 3 user roles (Volunteer, NGO, Admin) |
| **Objective 6** | Evaluate and improve the application | **Evaluate** | `docs/testing-report.md`, unit tests, AI feedback sentiment analysis, audit logs | Test coverage analysis, latency benchmarks, fairness audit reports |
| **Objective 7** | Demonstrate Vibe Coding and AI-assisted development practices | **Apply** | Incremental modular scaffolding, structured prompt development logs, Git version history | Git commit history, architecture decision records (ADRs) |
| **Objective 8** | Create and present a deployable solution | **Create** | `docker-compose.yml`, `docs/deployment-guide.md`, seed script with realistic demo data, interactive demonstration workflow | Clean environment deployment, live demo scripts |

---

## Detailed Objective Analysis

### Objective 1: Analyze Volunteer and NGO Coordination Requirements (Analyze)
- **Cognitive Process:** Differentiating between organizational needs (reliable, qualified, schedule-aligned volunteers) and volunteer motivations (flexible hours, skill development, community impact).
- **Deliverable:** Comprehensive analysis documenting why traditional manual volunteer coordination fails (42% attrition, scheduling clashes) and defining both functional (FR-1 through FR-8) and non-functional requirements.

### Objective 2: Design a Volunteer Matching and Coordination Solution (Create)
- **Cognitive Process:** Synthesizing diverse technical constraints into a cohesive, decoupled 3-tier microservice architecture.
- **Deliverable:** System Architecture diagrams, 13 detailed MongoDB database schemas with relational integrity, REST API route maps, and full UI wireframes.

### Objective 3: Apply Python Programming for Volunteer Matching (Apply)
- **Cognitive Process:** Translating conceptual multi-criteria matching rules into deterministic, production-grade Python algorithms.
- **Deliverable:** Implementation in `matching_engine.py` using Python loops, list comprehensions, dictionary mappings, set intersections for skill comparisons, NumPy/Pandas data structures, and Scikit-learn TF-IDF vector similarity.

### Objective 4: Apply AI and Prompt Engineering Techniques (Apply)
- **Cognitive Process:** Designing structured, context-rich prompt templates to turn cold mathematical vectors into human-understandable explanations.
- **Deliverable:** Prompt engineering pipelines for:
  - Match Explanation Generation (translating breakdown scores into actionable reasoning).
  - Skill Gap Improvement Recommendations.
  - Conversational Volunteer Assistant and NGO Opportunity Drafter.
  - Feedback Sentiment Classification.

### Objective 5: Develop an AI-Assisted Volunteer Coordination Application (Create)
- **Cognitive Process:** Full-lifecycle development of an operational full-stack application.
- **Deliverable:** A complete responsive web platform with role-based dashboards, interactive scheduling, conflict prevention, task tracking, and the flagship `/match-intelligence` dashboard.

### Objective 6: Evaluate and Improve the Application (Evaluate)
- **Cognitive Process:** Critiquing system performance, assessing algorithmic fairness, and validating against error bounds.
- **Deliverable:** Automated testing suites (Pytest, Jest/Supertest), stress test metrics ($<1.5$s per 500 candidate calculations), and algorithmic bias safeguards (demographic data exclusion).

### Objective 7: Demonstrate Vibe Coding and AI-Assisted Development Practices (Apply)
- **Cognitive Process:** Leveraging agentic AI workflows to rapidly scaffold, verify, refactor, and document software without sacrificing engineering rigor.
- **Deliverable:** Transparent development trail, meaningful Git commit history, and code documentation.

### Objective 8: Create and Present a Deployable Solution (Create)
- **Cognitive Process:** Assembling container configurations, environment variable definitions, database seed pipelines, and structured demonstration walkthroughs.
- **Deliverable:** Production-ready `docker-compose.yml`, self-contained seed scripts, and an end-to-end 14-step live demonstration workflow.
