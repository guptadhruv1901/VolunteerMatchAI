"""
VolunteerMatch AI - Core Deterministic Python Matching Engine
Bloom's Taxonomy Objective 3: Apply Python Programming for Volunteer Matching
"""

from typing import List, Dict, Tuple, Set, Optional
from ..schemas.matching_schemas import (
    VolunteerData,
    OpportunityData,
    WeightConfig,
    ScoreBreakdown,
    SkillGapAnalysis,
    MatchResult
)

def _normalize_string(text: str) -> str:
    """Normalize a string: lowercase, stripped, removes extra spaces."""
    if not text:
        return ""
    return " ".join(text.lower().strip().split())

def _calculate_skill_score(
    volunteer_skills: List[Dict[str, str]],
    required_skills: List[str],
    optional_skills: List[str]
) -> Tuple[float, List[str], List[str], List[str]]:
    """
    Computes skills compatibility score (0-100), matched skills,
    partially matched skills, and missing mandatory skills using set algebra and fuzzy sub-matching.
    """
    if not required_skills and not optional_skills:
        return 100.0, [], [], []

    # Map volunteer skills to normalized name and level weights
    # Beginner: 0.8, Intermediate: 1.0, Advanced: 1.2
    level_multipliers = {
        "beginner": 0.8,
        "intermediate": 1.0,
        "advanced": 1.2
    }
    
    vol_skill_dict = {}
    for s in volunteer_skills:
        s_name = _normalize_string(s.name if hasattr(s, 'name') else s.get("name", ""))
        s_lvl = _normalize_string(s.level if hasattr(s, 'level') else s.get("level", "intermediate"))
        if s_name:
            vol_skill_dict[s_name] = level_multipliers.get(s_lvl, 1.0)

    vol_skill_names = set(vol_skill_dict.keys())
    
    matched_skills = []
    partially_matched_skills = []
    missing_mandatory = []
    
    raw_skill_points = 0.0
    total_possible_points = 0.0

    # 1. Evaluate Mandatory Required Skills
    for req in required_skills:
        norm_req = _normalize_string(req)
        if not norm_req:
            continue
        total_possible_points += 1.0
        
        # Exact match
        if norm_req in vol_skill_names:
            matched_skills.append(req)
            weight = vol_skill_dict[norm_req]
            raw_skill_points += min(1.0, weight)
        else:
            # Check for partial / substring match
            found_partial = False
            for v_name in vol_skill_names:
                if norm_req in v_name or v_name in norm_req:
                    partially_matched_skills.append(f"{req} (via {v_name})")
                    raw_skill_points += 0.65
                    found_partial = True
                    break
            if not found_partial:
                missing_mandatory.append(req)

    # 2. Evaluate Optional / Bonus Skills (Up to 15% bonus boost)
    if optional_skills:
        for opt in optional_skills:
            norm_opt = _normalize_string(opt)
            if norm_opt in vol_skill_names:
                matched_skills.append(f"{opt} (Bonus)")
                raw_skill_points += 0.25
                total_possible_points += 0.15

    if total_possible_points == 0:
        score = 100.0
    else:
        score = min(100.0, (raw_skill_points / total_possible_points) * 100.0)

    return round(score, 1), matched_skills, partially_matched_skills, missing_mandatory


def _calculate_interest_score(
    volunteer_interests: List[str],
    opportunity_category: str,
    opportunity_description: str = ""
) -> float:
    """
    Calculates interest compatibility (0-100) based on category matches
    and description keywords.
    """
    if not volunteer_interests:
        return 60.0  # Sensible missing-data neutral baseline

    norm_category = _normalize_string(opportunity_category)
    norm_interests = [_normalize_string(i) for i in volunteer_interests]
    norm_desc = _normalize_string(opportunity_description)

    # Direct match with opportunity category
    for interest in norm_interests:
        if interest in norm_category or norm_category in interest:
            return 100.0

    # Keyword match in description
    keyword_hits = 0
    for interest in norm_interests:
        if interest and interest in norm_desc:
            keyword_hits += 1

    if keyword_hits >= 2:
        return 90.0
    elif keyword_hits == 1:
        return 75.0

    return 40.0


def _calculate_availability_score(
    volunteer_availability: List[Dict],
    opportunity_schedule: List[Dict]
) -> float:
    """
    Evaluates availability alignment across days and day slots (morning, afternoon, evening).
    """
    if not opportunity_schedule:
        # Flexible schedule
        return 100.0

    if not volunteer_availability:
        return 50.0  # Missing schedule data baseline

    opp_slots_set = set()
    for item in opportunity_schedule:
        day = _normalize_string(item.day if hasattr(item, 'day') else item.get("day", ""))
        slots = item.slots if hasattr(item, 'slots') else item.get("slots", [])
        if not slots:
            opp_slots_set.add(f"{day}:any")
        else:
            for s in slots:
                opp_slots_set.add(f"{day}:{_normalize_string(s)}")

    vol_slots_set = set()
    for item in volunteer_availability:
        day = _normalize_string(item.day if hasattr(item, 'day') else item.get("day", ""))
        slots = item.slots if hasattr(item, 'slots') else item.get("slots", [])
        if not slots:
            vol_slots_set.add(f"{day}:any")
        else:
            for s in slots:
                vol_slots_set.add(f"{day}:{_normalize_string(s)}")

    if not opp_slots_set:
        return 100.0

    # Calculate overlapping slots
    exact_overlap = opp_slots_set.intersection(vol_slots_set)
    if exact_overlap:
        ratio = len(exact_overlap) / len(opp_slots_set)
        return round(min(100.0, 50.0 + (ratio * 50.0)), 1)

    # Check same-day overlap with general slot
    opp_days = {s.split(":")[0] for s in opp_slots_set}
    vol_days = {s.split(":")[0] for s in vol_slots_set}
    day_overlap = opp_days.intersection(vol_days)
    if day_overlap:
        return 75.0

    return 25.0


def _calculate_experience_score(
    volunteer_years: float,
    required_level: str
) -> float:
    """
    Calculates experience compatibility based on required level:
    any (0+), beginner (0-1), intermediate (1-3), advanced (3+)
    """
    req = _normalize_string(required_level)
    if req in ["any", "beginner", ""]:
        return 100.0
    elif req == "intermediate":
        if volunteer_years >= 2.0:
            return 100.0
        elif volunteer_years >= 1.0:
            return 85.0
        elif volunteer_years >= 0.5:
            return 65.0
        return 40.0
    elif req == "advanced":
        if volunteer_years >= 3.0:
            return 100.0
        elif volunteer_years >= 2.0:
            return 80.0
        elif volunteer_years >= 1.0:
            return 60.0
        return 30.0

    return 90.0


def _calculate_location_score(
    volunteer_loc: Optional[Dict],
    opportunity_loc: Optional[Dict],
    working_mode: str
) -> float:
    """
    Calculates geographical compatibility.
    Remote opportunities grant 100% score regardless of location.
    """
    mode = _normalize_string(working_mode)
    if mode == "remote":
        return 100.0

    if not volunteer_loc or not opportunity_loc:
        return 70.0  # Baseline when location details are omitted

    v_city = _normalize_string(volunteer_loc.city if hasattr(volunteer_loc, 'city') else volunteer_loc.get("city", ""))
    o_city = _normalize_string(opportunity_loc.city if hasattr(opportunity_loc, 'city') else opportunity_loc.get("city", ""))
    
    v_state = _normalize_string(volunteer_loc.state if hasattr(volunteer_loc, 'state') else volunteer_loc.get("state", ""))
    o_state = _normalize_string(opportunity_loc.state if hasattr(opportunity_loc, 'state') else opportunity_loc.get("state", ""))

    if v_city and o_city and v_city == o_city:
        return 100.0
    elif v_state and o_state and v_state == o_state:
        return 80.0
    elif not v_city or not o_city:
        return 75.0

    return 40.0


def _calculate_working_mode_score(
    preferred_modes: List[str],
    opportunity_mode: str
) -> float:
    """
    Calculates working mode match (remote, on-site, hybrid).
    """
    if not preferred_modes:
        return 100.0  # Flexible volunteer

    opp_mode = _normalize_string(opportunity_mode)
    pref_set = {_normalize_string(m) for m in preferred_modes}

    if opp_mode in pref_set:
        return 100.0
    if "hybrid" in pref_set or opp_mode == "hybrid":
        return 85.0

    return 30.0


def _calculate_preference_score(
    volunteer: VolunteerData,
    opportunity: OpportunityData
) -> float:
    """Calculates general preference and profile completeness alignment."""
    pts = 70.0
    if volunteer.bio and len(volunteer.bio.strip()) > 30:
        pts += 15.0
    if len(volunteer.skills) >= 3:
        pts += 15.0
    return min(100.0, pts)


def _calculate_confidence_score(
    volunteer: VolunteerData,
    opportunity: OpportunityData
) -> float:
    """
    Computes recommendation confidence (0-100) based strictly on
    data completeness and profile maturity, separating confidence from match compatibility.
    """
    confidence_points = 0.0
    max_points = 6.0

    if volunteer.skills:
        confidence_points += 1.5
    if volunteer.interests:
        confidence_points += 1.0
    if volunteer.availability:
        confidence_points += 1.0
    if volunteer.location and volunteer.location.city:
        confidence_points += 1.0
    if volunteer.bio and len(volunteer.bio) > 20:
        confidence_points += 0.75
    if opportunity.requiredSkills:
        confidence_points += 0.75

    raw_conf = (confidence_points / max_points) * 100.0
    return round(max(30.0, min(98.0, raw_conf)), 1)


def calculate_match(
    volunteer: VolunteerData,
    opportunity: OpportunityData,
    weights: Optional[WeightConfig] = None
) -> MatchResult:
    """
    Calculates deterministic multi-factor compatibility score and returns
    explainable breakdown, skill gap analytics, and confidence metrics.
    """
    if weights is None:
        weights = WeightConfig()

    # 1. Skills scoring
    skill_score, matched_skills, partial_skills, missing_mandatory = _calculate_skill_score(
        volunteer.skills,
        opportunity.requiredSkills,
        opportunity.optionalSkills
    )

    # 2. Interest scoring
    interest_score = _calculate_interest_score(
        volunteer.interests,
        opportunity.category,
        opportunity.description or ""
    )

    # 3. Availability scoring
    avail_score = _calculate_availability_score(
        volunteer.availability,
        opportunity.scheduleSlots
    )

    # 4. Experience scoring
    exp_score = _calculate_experience_score(
        volunteer.experienceYears,
        opportunity.experienceLevel
    )

    # 5. Location scoring
    loc_score = _calculate_location_score(
        volunteer.location,
        opportunity.location,
        opportunity.workingMode
    )

    # 6. Working mode scoring
    mode_score = _calculate_working_mode_score(
        volunteer.preferredModes,
        opportunity.workingMode
    )

    # 7. Preference alignment
    pref_score = _calculate_preference_score(volunteer, opportunity)

    # 8. Compute weighted overall score
    raw_weighted_score = (
        (weights.skills * skill_score) +
        (weights.interest * interest_score) +
        (weights.availability * avail_score) +
        (weights.experience * exp_score) +
        (weights.location * loc_score) +
        (weights.workingMode * mode_score) +
        (weights.preferences * pref_score)
    )

    # Mandatory skill penalty: if opportunity requires skills and candidate possesses 0 matching/partial skills,
    # apply a 40% penalty cap so a completely unqualified candidate is not falsely rated high
    if opportunity.requiredSkills and len(matched_skills) == 0 and len(partial_skills) == 0:
        total_score = round(raw_weighted_score * 0.55, 1)
    elif opportunity.requiredSkills and len(missing_mandatory) > len(matched_skills):
        total_score = round(raw_weighted_score * 0.85, 1)
    else:
        total_score = round(raw_weighted_score, 1)

    total_score = round(max(0.0, min(100.0, total_score)), 1)

    # 9. Recommendation confidence
    confidence = _calculate_confidence_score(volunteer, opportunity)

    # 10. Recommended skills to develop
    recommended_to_develop = []
    for m in missing_mandatory:
        recommended_to_develop.append(f"Develop practical proficiency in {m}")
    if not missing_mandatory and opportunity.optionalSkills:
        for opt in opportunity.optionalSkills:
            if opt not in matched_skills:
                recommended_to_develop.append(f"Learn optional skill: {opt}")

    skill_gap = SkillGapAnalysis(
        matchedSkills=matched_skills,
        partiallyMatchedSkills=partial_skills,
        missingMandatorySkills=missing_mandatory,
        recommendedSkills=recommended_to_develop[:3]
    )

    breakdown = ScoreBreakdown(
        skillsScore=skill_score,
        interestScore=interest_score,
        availabilityScore=avail_score,
        experienceScore=exp_score,
        locationScore=loc_score,
        workingModeScore=mode_score,
        preferencesScore=pref_score
    )

    # 11. Generate deterministic explanation
    explanation_parts = []
    if skill_score >= 80:
        skill_str = ", ".join(matched_skills[:3]) if matched_skills else "the required core skills"
        explanation_parts.append(f"matches strong technical qualifications in {skill_str}")
    elif skill_score < 50:
        missing_str = ", ".join(missing_mandatory[:2]) if missing_mandatory else "key skills"
        explanation_parts.append(f"requires additional development in {missing_str}")

    if interest_score >= 80:
        explanation_parts.append(f"expresses high enthusiasm for {opportunity.category}")

    if avail_score >= 80:
        explanation_parts.append("shares compatible scheduling availability")
    elif avail_score < 40:
        explanation_parts.append("has possible schedule differences")

    if mode_score >= 85:
        explanation_parts.append(f"aligns with {opportunity.workingMode} volunteering mode")

    if not explanation_parts:
        summary_text = f"Profile shows moderate alignment ({total_score}%) with the role requirements."
    else:
        vol_name = volunteer.name or "Candidate"
        summary_text = f"{vol_name} has a {total_score}% compatibility match: " + "; ".join(explanation_parts) + "."

    return MatchResult(
        volunteerId=volunteer.id,
        opportunityId=opportunity.id,
        compatibilityScore=total_score,
        confidence=confidence,
        breakdown=breakdown,
        skillGap=skill_gap,
        explanation=summary_text
    )


def rank_opportunities_for_volunteer(
    volunteer: VolunteerData,
    opportunities: List[OpportunityData],
    weights: Optional[WeightConfig] = None
) -> List[MatchResult]:
    """Ranks all opportunities for a specific volunteer, sorted descending by compatibility score."""
    results = [calculate_match(volunteer, opp, weights) for opp in opportunities]
    results.sort(key=lambda m: m.compatibilityScore, reverse=True)
    return results


def rank_volunteers_for_opportunity(
    opportunity: OpportunityData,
    volunteers: List[VolunteerData],
    weights: Optional[WeightConfig] = None
) -> List[MatchResult]:
    """Ranks all volunteers for an opportunity, sorted descending by compatibility score."""
    results = [calculate_match(vol, opportunity, weights) for vol in volunteers]
    results.sort(key=lambda m: m.compatibilityScore, reverse=True)
    return results
