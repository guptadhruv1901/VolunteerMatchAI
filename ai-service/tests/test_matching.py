import pytest
from app.schemas.matching_schemas import (
    VolunteerData,
    OpportunityData,
    SkillItem,
    AvailabilitySlot,
    LocationData,
    WeightConfig
)
from app.algorithms.matching_engine import (
    calculate_match,
    rank_opportunities_for_volunteer,
    rank_volunteers_for_opportunity,
    _calculate_skill_score,
    _calculate_location_score
)

def test_perfect_match():
    volunteer = VolunteerData(
        id="vol-1",
        name="Rahul Sharma",
        skills=[
            SkillItem(name="Communication", level="advanced"),
            SkillItem(name="Event Management", level="intermediate"),
            SkillItem(name="Environmental Awareness", level="intermediate")
        ],
        interests=["Environmental Conservation", "Community Outreach"],
        experienceYears=2.5,
        availability=[AvailabilitySlot(day="Saturday", slots=["morning", "afternoon"])],
        location=LocationData(city="Bangalore", state="Karnataka"),
        preferredModes=["on-site", "hybrid"],
        bio="Experienced volunteer passionate about environmental tree-planting."
    )

    opportunity = OpportunityData(
        id="opp-1",
        title="Urban Afforestation Drive",
        category="Environmental Conservation",
        requiredSkills=["Communication", "Event Management"],
        optionalSkills=["Environmental Awareness"],
        experienceLevel="intermediate",
        scheduleSlots=[AvailabilitySlot(day="Saturday", slots=["morning"])],
        location=LocationData(city="Bangalore", state="Karnataka"),
        workingMode="on-site"
    )

    result = calculate_match(volunteer, opportunity)

    assert result.compatibilityScore >= 90.0
    assert result.breakdown.skillsScore >= 90.0
    assert result.breakdown.interestScore == 100.0
    assert result.breakdown.locationScore == 100.0
    assert result.breakdown.workingModeScore == 100.0
    assert "Communication" in result.skillGap.matchedSkills
    assert len(result.skillGap.missingMandatorySkills) == 0
    assert result.confidence >= 80.0

def test_missing_mandatory_skills():
    volunteer = VolunteerData(
        id="vol-2",
        name="Aisha Patel",
        skills=[SkillItem(name="Cooking", level="beginner")],
        interests=["Education"],
        experienceYears=0.5,
        availability=[],
        location=LocationData(city="Mumbai"),
        preferredModes=["remote"]
    )

    opportunity = OpportunityData(
        id="opp-2",
        title="Python Coding Camp Mentor",
        category="Technology & Education",
        requiredSkills=["Python", "Data Structures", "Teaching"],
        optionalSkills=["Git"],
        experienceLevel="advanced",
        workingMode="remote"
    )

    result = calculate_match(volunteer, opportunity)

    assert result.compatibilityScore < 50.0
    assert result.breakdown.skillsScore == 0.0
    assert "Python" in result.skillGap.missingMandatorySkills
    assert "Data Structures" in result.skillGap.missingMandatorySkills
    assert len(result.skillGap.recommendedSkills) > 0

def test_remote_location_scoring():
    v_loc = LocationData(city="Delhi")
    o_loc = LocationData(city="San Francisco")
    
    score_remote = _calculate_location_score(v_loc, o_loc, "remote")
    assert score_remote == 100.0

    score_onsite = _calculate_location_score(v_loc, o_loc, "on-site")
    assert score_onsite < 50.0

def test_ranking_opportunities():
    volunteer = VolunteerData(
        id="vol-3",
        skills=[SkillItem(name="Teaching", level="advanced")],
        interests=["Education"],
        experienceYears=2.0,
        availability=[AvailabilitySlot(day="Sunday", slots=["morning"])],
        preferredModes=["remote"]
    )

    opp_high = OpportunityData(
        id="opp-high",
        title="Remote Math Tutor",
        category="Education",
        requiredSkills=["Teaching"],
        workingMode="remote",
        scheduleSlots=[AvailabilitySlot(day="Sunday", slots=["morning"])]
    )

    opp_low = OpportunityData(
        id="opp-low",
        title="Heavy Construction Helper",
        category="Infrastructure",
        requiredSkills=["Carpentry", "Masonry"],
        workingMode="on-site"
    )

    ranked = rank_opportunities_for_volunteer(volunteer, [opp_low, opp_high])
    assert ranked[0].opportunityId == "opp-high"
    assert ranked[1].opportunityId == "opp-low"
    assert ranked[0].compatibilityScore > ranked[1].compatibilityScore
