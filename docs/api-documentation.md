# VolunteerMatch AI – REST API Specification & Catalog

---

## 1. Overview
The VolunteerMatch AI REST API Gateway is built on Express.js and orchestrates interactions between the React 19 frontend, MongoDB data persistence, and the Python FastAPI matching microservice.

- **Base URL:** `http://localhost:5000/api`
- **Authentication Scheme:** Bearer Token (JSON Web Token - RFC 7519)
- **Content-Type:** `application/json`

---

## 2. Authentication & User Endpoints (`/api/auth`)

### 2.1 User Registration
- **Route:** `POST /api/auth/register`
- **Access:** Public
- **Request Body:**
```json
{
  "name": "Ananya Sen",
  "email": "ananya.sen@gmail.com",
  "password": "Password123!",
  "role": "volunteer",
  "volunteerDetails": {
    "skills": [{ "name": "Python", "level": "advanced" }],
    "location": { "city": "Mumbai" }
  }
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "token": "eyJhbGciOi...",
  "user": {
    "id": "673dd38a1924ef0182",
    "name": "Ananya Sen",
    "email": "ananya.sen@gmail.com",
    "role": "volunteer",
    "status": "active"
  }
}
```

### 2.2 User Login
- **Route:** `POST /api/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "rahul.sharma@gmail.com",
  "password": "Password123!"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOi...",
  "user": { "id": "...", "name": "Rahul Sharma", "role": "volunteer" },
  "profile": { "headline": "Environmental Campaign Organizer" }
}
```

---

## 3. Match Intelligence & Recommendations (`/api/matches`, `/api/match-intelligence`)

### 3.1 Get Opportunity Recommendations for Volunteer
- **Route:** `GET /api/matches/recommendations/opportunities`
- **Access:** Volunteer (Protected)
- **Response (200 OK):**
```json
{
  "success": true,
  "count": 5,
  "recommendations": [
    {
      "opportunity": {
        "_id": "673dd49a8812c",
        "title": "Urban Afforestation & Tree Planting Drive",
        "category": "Environmental Conservation"
      },
      "compatibilityScore": 92.5,
      "confidence": 88.0,
      "breakdown": {
        "skillsScore": 95,
        "interestScore": 100,
        "availabilityScore": 90,
        "experienceScore": 100,
        "locationScore": 100,
        "workingModeScore": 100,
        "preferencesScore": 85
      },
      "skillGap": {
        "matchedSkills": ["Environmental Awareness", "Team Coordination"],
        "partiallyMatchedSkills": [],
        "missingMandatorySkills": [],
        "recommendedSkills": ["First Aid certification"]
      },
      "aiExplanation": "Rahul Sharma is a 92.5% match for Urban Afforestation Drive..."
    }
  ]
}
```

### 3.2 Compare Multiple Volunteer Candidates Side-by-Side
- **Route:** `POST /api/match-intelligence/compare`
- **Access:** Protected
- **Request Body:**
```json
{
  "opportunityId": "673dd49a8812c",
  "volunteerIds": ["673dd38a1924ef0182", "673dd39b2014ea0291"]
}
```

---

## 4. Conflict-Aware Scheduling Endpoints (`/api/schedules`)

### 4.1 Create Schedule with Real-time Overlap Detection
- **Route:** `POST /api/schedules`
- **Access:** NGO Coordinator / Admin (Protected)
- **Request Body:**
```json
{
  "opportunityId": "673dd49a8812c",
  "volunteerId": "673dd38a1924ef0182",
  "title": "Shift A",
  "date": "2026-11-25",
  "startTime": "08:30",
  "endTime": "12:30",
  "forceOverride": false
}
```
- **Response on Conflict (409 Conflict):**
```json
{
  "success": false,
  "conflict": true,
  "message": "Schedule conflict detected with existing commitment 'Youth Mentoring Shift' (09:00 - 13:00) for opportunity 'Coding Camp'."
}
```
