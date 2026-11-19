# VolunteerMatch AI – Database Design & Schema Specification
**Bloom's Taxonomy Objective 2: Design Data Models & Entity Relationships**  
*Level: Create*

---

## 1. Overview & Data Modeling Strategy
VolunteerMatch AI uses MongoDB with Mongoose ODM. Collections are designed to balance normalization (to prevent data inconsistencies) with embedded subdocuments for read-heavy operations like opportunity tags, availability slots, and match score breakdowns.

---

## 2. Entity-Relationship (ER) Architecture

```
       [User] (1) <──────> (1) [VolunteerProfile]
         |
         +───────> (1) [Organization] (1) <───────+
                                                  | (1:N)
                                          [Opportunity]
                                                  |
           +--------------------+-----------------+-------------------+
           | (1:N)              | (1:N)           | (1:N)             | (1:N)
     [Application]           [Match]          [Schedule]           [Task]
           |                    |                 |                   |
           +--------------------+-----------------+-------------------+
                                | (Referenced by Volunteer)
                                v
                      [ParticipationRecord]
                                |
                           [Feedback]
```

---

## 3. Detailed Collection Schemas

### 3.1 Users (`users`)
- `_id`: ObjectId
- `name`: String (Required, trimmed)
- `email`: String (Required, unique, indexed, lowercase)
- `password`: String (bcrypt hash, min length 8)
- `role`: Enum (`'volunteer'`, `'ngo'`, `'admin'`)
- `status`: Enum (`'active'`, `'pending'`, `'suspended'`)
- `avatar`: String (URL or fallback initials)
- `createdAt`: Date (Auto timestamp)
- `updatedAt`: Date (Auto timestamp)

### 3.2 VolunteerProfiles (`volunteerprofiles`)
- `_id`: ObjectId
- `user`: ObjectId (Ref: `User`, unique indexed)
- `headline`: String
- `bio`: String
- `phone`: String
- `location`: { `city`: String, `state`: String, `country`: String, `address`: String }
- `skills`: [{ `name`: String, `level`: Enum(`'beginner'`, `'intermediate'`, `'advanced'`) }]
- `interests`: [String] (e.g., `'Environment'`, `'Education'`, `'Animal Welfare'`)
- `experienceYears`: Number (default: 0)
- `preferredModes`: [Enum(`'remote'`, `'on-site'`, `'hybrid'`)]
- `availability`: [{ `day`: Enum(`'Monday'`, `'Tuesday'`, `'Wednesday'`, `'Thursday'`, `'Friday'`, `'Saturday'`, `'Sunday'`), `slots`: [Enum(`'morning'`, `'afternoon'`, `'evening'`)] }]
- `totalHoursServed`: Number (default: 0)
- `completedActivitiesCount`: Number (default: 0)
- `rating`: Number (default: 5.0)

### 3.3 Organizations (`organizations`)
- `_id`: ObjectId
- `user`: ObjectId (Ref: `User`, unique indexed)
- `name`: String (Required)
- `mission`: String
- `description`: String
- `category`: String (e.g., `'Environmental Conservation'`, `'Education'`, `'Healthcare'`)
- `registrationNumber`: String
- `website`: String
- `email`: String
- `phone`: String
- `location`: { `city`: String, `state`: String, `address`: String }
- `isVerified`: Boolean (default: false, toggled by Admin)
- `verifiedAt`: Date
- `logo`: String

### 3.4 Opportunities (`opportunities`)
- `_id`: ObjectId
- `organization`: ObjectId (Ref: `Organization`, required, indexed)
- `title`: String (Required, indexed)
- `description`: String (Required)
- `category`: String (Required, indexed)
- `requiredSkills`: [String] (Required)
- `optionalSkills`: [String]
- `experienceLevel`: Enum(`'any'`, `'beginner'`, `'intermediate'`, `'advanced'`)
- `workingMode`: Enum(`'remote'`, `'on-site'`, `'hybrid'`)
- `location`: { `city`: String, `address`: String }
- `startDate`: Date
- `endDate`: Date
- `scheduleTime`: String (e.g., `'Saturdays 10:00 AM - 2:00 PM'`)
- `scheduleSlots`: [{ `day`: String, `slot`: String }]
- `capacity`: Number (Required, default: 5)
- `enrolledCount`: Number (default: 0)
- `status`: Enum(`'draft'`, `'active'`, `'filled'`, `'completed'`, `'cancelled'`)
- `createdAt`: Date

### 3.5 Applications (`applications`)
- `_id`: ObjectId
- `opportunity`: ObjectId (Ref: `Opportunity`, required, indexed)
- `volunteer`: ObjectId (Ref: `User`, required, indexed)
- `organization`: ObjectId (Ref: `Organization`, required)
- `personalStatement`: String
- `status`: Enum(`'applied'`, `'shortlisted'`, `'approved'`, `'rejected'`, `'completed'`)
- `reviewedAt`: Date
- `notes`: String
- `createdAt`: Date

### 3.6 Matches (`matches`)
- `_id`: ObjectId
- `volunteer`: ObjectId (Ref: `User`, required, indexed)
- `opportunity`: ObjectId (Ref: `Opportunity`, required, indexed)
- `compatibilityScore`: Number (0 - 100, calculated by Python engine)
- `breakdown`: {
    `skillsScore`: Number,
    `interestScore`: Number,
    `availabilityScore`: Number,
    `experienceScore`: Number,
    `locationScore`: Number,
    `workingModeScore`: Number,
    `preferencesScore`: Number
  }
- `matchedSkills`: [String]
- `missingSkills`: [String]
- `confidence`: Number (0 - 100)
- `aiExplanation`: String
- `status`: Enum(`'recommended'`, `'accepted'`, `'dismissed'`, `'applied'`)
- `calculatedAt`: Date

### 3.7 Schedules (`schedules`)
- `_id`: ObjectId
- `opportunity`: ObjectId (Ref: `Opportunity`, required)
- `volunteer`: ObjectId (Ref: `User`, required, indexed)
- `organization`: ObjectId (Ref: `Organization`, required)
- `date`: Date (Required, indexed)
- `startTime`: String (HH:mm format)
- `endTime`: String (HH:mm format)
- `status`: Enum(`'scheduled'`, `'confirmed'`, `'completed'`, `'cancelled'`)
- `hasConflict`: Boolean (default: false)
- `conflictReason`: String

### 3.8 Tasks (`tasks`)
- `_id`: ObjectId
- `opportunity`: ObjectId (Ref: `Opportunity`, required)
- `volunteer`: ObjectId (Ref: `User`, required, indexed)
- `organization`: ObjectId (Ref: `Organization`, required)
- `title`: String (Required)
- `description`: String
- `dueDate`: Date
- `priority`: Enum(`'low'`, `'medium'`, `'high'`)
- `status`: Enum(`'todo'`, `'in_progress'`, `'completed'`)
- `completedAt`: Date

### 3.9 ParticipationRecords (`participationrecords`)
- `_id`: ObjectId
- `volunteer`: ObjectId (Ref: `User`, required, indexed)
- `opportunity`: ObjectId (Ref: `Opportunity`, required)
- `organization`: ObjectId (Ref: `Organization`, required)
- `hoursServed`: Number (Required)
- `completionDate`: Date (Required)
- `certificateId`: String (unique generated identifier)
- `verifiedByNgo`: Boolean (default: true)

### 3.10 Feedback (`feedbacks`)
- `_id`: ObjectId
- `opportunity`: ObjectId (Ref: `Opportunity`, required)
- `fromUser`: ObjectId (Ref: `User`, required)
- `toUser`: ObjectId (Ref: `User`)
- `organization`: ObjectId (Ref: `Organization`)
- `rating`: Number (1 - 5 stars)
- `comment`: String
- `sentiment`: Enum(`'positive'`, `'neutral'`, `'negative'`)
- `aiKeywords`: [String]
- `createdAt`: Date

### 3.11 Notifications (`notifications`)
- `_id`: ObjectId
- `user`: ObjectId (Ref: `User`, required, indexed)
- `title`: String
- `message`: String
- `type`: Enum(`'application_status'`, `'new_recommendation'`, `'task_assigned'`, `'schedule_update'`, `'system'`)
- `link`: String
- `isRead`: Boolean (default: false)
- `createdAt`: Date

### 3.12 AIInteractionLogs (`aiinteractionlogs`)
- `_id`: ObjectId
- `user`: ObjectId (Ref: `User`, required)
- `type`: Enum(`'volunteer_assistant'`, `'ngo_assistant'`, `'profile_enhancement'`, `'opportunity_drafter'`)
- `prompt`: String
- `response`: String
- `latencyMs`: Number
- `createdAt`: Date

### 3.13 RecommendationAuditLogs (`recommendationauditlogs`)
- `_id`: ObjectId
- `volunteerId`: String
- `opportunityId`: String
- `weightsUsed`: Object
- `rawScore`: Number
- `finalScore`: Number
- `modelEngineVersion`: String
- `timestamp`: Date

---

## 4. Indexing Strategy
1. Compound Unique Index: `{ email: 1 }` on `users`.
2. Compound Index: `{ opportunity: 1, volunteer: 1 }` unique on `applications`.
3. Compound Index: `{ opportunity: 1, volunteer: 1 }` on `matches`.
4. Range Queries: `{ date: 1, volunteer: 1 }` on `schedules` for conflict detection.
5. Text Indexes: `{ title: 'text', description: 'text', category: 'text' }` on `opportunities` for rapid semantic & keyword search.
