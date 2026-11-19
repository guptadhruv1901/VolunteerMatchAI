from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class SkillItem(BaseModel):
    name: str
    level: Optional[str] = "intermediate"  # beginner, intermediate, advanced

class AvailabilitySlot(BaseModel):
    day: str  # Monday, Tuesday, etc.
    slots: List[str] = []  # morning, afternoon, evening

class LocationData(BaseModel):
    city: Optional[str] = ""
    state: Optional[str] = ""
    address: Optional[str] = ""

class VolunteerData(BaseModel):
    id: str
    name: Optional[str] = "Anonymous Volunteer"
    skills: List[SkillItem] = []
    interests: List[str] = []
    experienceYears: float = 0.0
    availability: List[AvailabilitySlot] = []
    location: Optional[LocationData] = None
    preferredModes: List[str] = ["remote", "on-site", "hybrid"]
    preferences: Optional[Dict[str, Any]] = None
    bio: Optional[str] = ""

class OpportunityData(BaseModel):
    id: str
    title: str
    category: str
    requiredSkills: List[str] = []
    optionalSkills: List[str] = []
    experienceLevel: str = "any"  # any, beginner, intermediate, advanced
    scheduleSlots: List[AvailabilitySlot] = []
    location: Optional[LocationData] = None
    workingMode: str = "hybrid"  # remote, on-site, hybrid
    description: Optional[str] = ""

class WeightConfig(BaseModel):
    skills: float = 0.30
    interest: float = 0.20
    availability: float = 0.15
    experience: float = 0.10
    location: float = 0.10
    workingMode: float = 0.10
    preferences: float = 0.05

class ScoreBreakdown(BaseModel):
    skillsScore: float
    interestScore: float
    availabilityScore: float
    experienceScore: float
    locationScore: float
    workingModeScore: float
    preferencesScore: float

class SkillGapAnalysis(BaseModel):
    matchedSkills: List[str]
    partiallyMatchedSkills: List[str]
    missingMandatorySkills: List[str]
    recommendedSkills: List[str]

class MatchResult(BaseModel):
    volunteerId: str
    opportunityId: str
    compatibilityScore: float
    confidence: float
    breakdown: ScoreBreakdown
    skillGap: SkillGapAnalysis
    explanation: str

class SingleMatchRequest(BaseModel):
    volunteer: VolunteerData
    opportunity: OpportunityData
    weights: Optional[WeightConfig] = None

class BulkOpportunitiesMatchRequest(BaseModel):
    volunteer: VolunteerData
    opportunities: List[OpportunityData]
    weights: Optional[WeightConfig] = None

class BulkVolunteersMatchRequest(BaseModel):
    opportunity: OpportunityData
    volunteers: List[VolunteerData]
    weights: Optional[WeightConfig] = None
