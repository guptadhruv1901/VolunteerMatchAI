# VolunteerMatch AI – AI Architecture, Prompt Engineering & Algorithm Specification

---

## 1. Algorithmic Matching Philosophy: Determinism Over Hallucination
In high-stakes civic coordination, relying solely on an LLM to guess numerical compatibility introduces stochastic variance, uncalibrated percentages, and demographic bias.

VolunteerMatch AI implements a **deterministic, explainable two-stage pipeline**:
1. **Stage 1 (Mathematical Vector Calculation):** The Python FastAPI microservice computes exact compatibility scores ($0 - 100$) using set algebra, fuzzy token matching, and weighted multi-factor formulas.
2. **Stage 2 (Generative Translation & Natural Explanation):** The LLM receives the computed scores and breakdown context, transforming cold metrics into empowering human-readable explanations.

---

## 2. Multi-Factor Scoring Mathematical Model

$$\text{Compatibility Score} = \sum_{i=1}^{7} w_i \cdot S_i$$

### Parameter Weight Matrix
| Parameter ($i$) | Weight ($w_i$) | Evaluation Logic | Normalization & Missing Data Handling |
|---|---|---|---|
| **Skills ($S_{\text{skill}}$)** | **30% (0.30)** | Exact set intersection + substring partial matches + proficiency multipliers (Beginner: 0.8, Inter: 1.0, Adv: 1.2) | Missing mandatory skills apply penalty factor |
| **Interest ($S_{\text{int}}$)** | **20% (0.20)** | Categorical domain containment + TF keyword density in role description | Defaults to neutral baseline (60%) if unstated |
| **Availability ($S_{\text{avail}}$)** | **15% (0.15)** | Day-of-week and time slot (morning/afternoon/evening) overlap ratio | Flexible volunteer default (100% if opp has open schedule) |
| **Experience ($S_{\text{exp}}$)** | **10% (0.10)** | Volunteer years vs required threshold (Beginner: 0-1, Inter: 1-3, Adv: 3+) | Scaled piecewise curve |
| **Location ($S_{\text{loc}}$)** | **10% (0.10)** | Remote = 100%; City match = 100%; State match = 80%; Other = 40% | Remote roles remove geographical penalty |
| **Working Mode ($S_{\text{mode}}$)** | **10% (0.10)** | Set membership in preferred modes (`['remote', 'on-site', 'hybrid']`) | Hybrid provides 85% partial compatibility |
| **Preferences ($S_{\text{pref}}$)** | **5% (0.05)** | Completeness of bio and breadth of civic portfolio | Baseline 70% scaled by profile maturity |

---

## 3. Prompt Engineering Templates

### 3.1 Template: Recommendation Explanation
```markdown
System Prompt:
You are an AI Volunteer Coordination Assistant for VolunteerMatch AI.
Your role is to explain transparently why a volunteer was matched with an opportunity.
CRITICAL RULES:
1. Ground your explanation STRICTLY on the provided deterministic scores and matching parameters.
2. DO NOT invent or fabricate match percentages or imaginary qualifications.
3. Be professional, supportive, and highlight both strong alignments and areas for growth.

User Prompt:
Volunteer Name: {volunteerName}
Opportunity Title: {opportunityTitle}
Category: {category}
Calculated Compatibility Score: {compatibilityScore}/100
Breakdown:
- Skills Score (30% weight): {skillsScore}/100 (Matched: {matchedSkills}; Missing: {missingSkills})
- Interest Score (20% weight): {interestScore}/100
- Availability Score (15% weight): {availabilityScore}/100
- Experience Score (10% weight): {experienceScore}/100
- Location Score (10% weight): {locationScore}/100
- Working Mode Score (10% weight): {workingModeScore}/100

Generate a concise 2-3 sentence personalized explanation explaining this match.
```

### 3.2 Template: AI Bio Enhancement
```markdown
System Prompt:
You are a professional civic resume and volunteer profile optimizer.
Convert basic or fragmented user inputs into an engaging, polished, 2-3 sentence volunteer bio that highlights community passion, practical skills, and reliability.

User Prompt:
Current Bio Notes: "{rawBio}"
Skills: {skillsList}
Interests: {interestsList}
Experience Years: {experienceYears}
```

---

## 4. Algorithmic Fairness & Bias Auditing
1. **Exclusion of Sensitive Demographics:** The matching engine does not collect or evaluate age, gender, ethnicity, religion, or sexual orientation.
2. **Missing Information Policy:** Missing optional information reduces recommendation *confidence*, but does not disproportionately penalize the volunteer's compatibility fit.
3. **Audit Logging:** Every recommendation is recorded in `RecommendationAuditLogs` with the raw input vectors and weight distributions.
