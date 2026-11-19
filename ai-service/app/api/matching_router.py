from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from ..schemas.matching_schemas import (
    SingleMatchRequest,
    BulkOpportunitiesMatchRequest,
    BulkVolunteersMatchRequest,
    MatchResult,
    WeightConfig
)
from ..algorithms.matching_engine import (
    calculate_match,
    rank_opportunities_for_volunteer,
    rank_volunteers_for_opportunity
)

router = APIRouter(prefix="/matching", tags=["Matching"])

@router.post("/calculate", response_model=MatchResult)
def calculate_single_match(request: SingleMatchRequest):
    """
    Computes deterministic multi-factor match score, breakdown,
    skill gap analysis, confidence and explanation for a single volunteer-opportunity pair.
    """
    try:
        result = calculate_match(
            volunteer=request.volunteer,
            opportunity=request.opportunity,
            weights=request.weights
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Matching calculation error: {str(e)}")

@router.post("/recommend/opportunities", response_model=List[MatchResult])
def recommend_opportunities(request: BulkOpportunitiesMatchRequest):
    """
    Ranks opportunities for a volunteer, ordered descending by compatibility score.
    """
    try:
        ranked = rank_opportunities_for_volunteer(
            volunteer=request.volunteer,
            opportunities=request.opportunities,
            weights=request.weights
        )
        return ranked
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation error: {str(e)}")

@router.post("/recommend/volunteers", response_model=List[MatchResult])
def recommend_volunteers(request: BulkVolunteersMatchRequest):
    """
    Ranks volunteers for an opportunity, ordered descending by compatibility score.
    """
    try:
        ranked = rank_volunteers_for_opportunity(
            opportunity=request.opportunity,
            volunteers=request.volunteers,
            weights=request.weights
        )
        return ranked
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Volunteer ranking error: {str(e)}")

@router.get("/weights/default", response_model=WeightConfig)
def get_default_weights():
    """Returns the default matching weight distribution."""
    return WeightConfig()

@router.get("/explain/{match_id}")
def get_match_explanation_meta(match_id: str):
    """Returns metadata and auditing specification for explainable match results."""
    return {
        "matchId": match_id,
        "engine": "Python Deterministic Weighted Matching Engine v1.0",
        "parameters": [
            {"parameter": "Skills Compatibility", "weight": "30%", "formula": "Normalized set intersection + level multiplier"},
            {"parameter": "Interest Compatibility", "weight": "20%", "formula": "Domain category matching + keyword density"},
            {"parameter": "Availability Compatibility", "weight": "15%", "formula": "Day & slot overlap ratio"},
            {"parameter": "Experience Compatibility", "weight": "10%", "formula": "Years served vs required tier"},
            {"parameter": "Location Compatibility", "weight": "10%", "formula": "Remote 100% or city/state alignment"},
            {"parameter": "Working Mode Compatibility", "weight": "10%", "formula": "Preferred mode containment"},
            {"parameter": "Preferences Alignment", "weight": "5%", "formula": "Profile completeness score"}
        ]
    }
