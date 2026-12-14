from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import RecommendationResponse, RecommendationUpdateRequest
from app.services.supabase_service import postgrest_select, postgrest_update

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.get(
    "",
    response_model=list[RecommendationResponse],
    summary="List agricultural recommendations linked to user's scans",
)
def list_recommendations(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> list[RecommendationResponse]:
    rows = postgrest_select(
        "recommendations",
        auth.access_token,
        settings,
        params={
            "select": "id,scan_id,disease_record_id,category,title,description,source,is_completed,created_at",
            "order": "created_at.desc",
        },
    )
    return [RecommendationResponse(**row) for row in rows]


@router.patch(
    "/{recommendation_id}",
    response_model=RecommendationResponse,
    summary="Update recommendation completion status",
)
def update_recommendation(
    recommendation_id: str,
    body: RecommendationUpdateRequest,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> RecommendationResponse:
    rows = postgrest_update(
        "recommendations",
        {"id": f"eq.{recommendation_id}"},
        {"is_completed": body.is_completed},
        auth.access_token,
        settings,
    )
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recommendation not found.",
        )
    return RecommendationResponse(**rows[0])
