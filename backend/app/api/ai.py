from fastapi import APIRouter, Depends

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import AIChatRequest, AIChatResponse
from app.services.ai.gemini_service import chat_with_agronomist
from app.services.supabase_service import postgrest_select

router = APIRouter(prefix="/ai", tags=["AI Assistant"])


@router.post(
    "/chat",
    response_model=AIChatResponse,
    summary="Chat with the Gemini-powered AgriVision AI Agronomist",
)
def ai_agronomist_chat(
    body: AIChatRequest,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> AIChatResponse:
    """Provide context-aware agricultural advice grounded in the grower's plants, scans, and weather."""
    plants = postgrest_select(
        "plants",
        auth.access_token,
        settings,
        params={
            "select": "name,crop_type,plot_location,health_status,notes",
            "order": "updated_at.desc",
            "limit": "15",
        },
    )
    scans = postgrest_select(
        "plant_scans",
        auth.access_token,
        settings,
        params={
            "select": "id,crop_identified,is_healthy,overall_severity,scanned_at",
            "order": "scanned_at.desc",
            "limit": "10",
        },
    )
    diseases = postgrest_select(
        "disease_records",
        auth.access_token,
        settings,
        params={
            "select": "scan_id,disease_name,severity,affected_area_pct",
            "order": "detected_at.desc",
            "limit": "10",
        },
    )

    context_lines = [
        f"Grower: {auth.user.full_name or auth.user.email}",
        f"Profile Location: {auth.user.location or 'Not set'}",
    ]
    if body.weather_summary.strip():
        context_lines.append(f"Current Local Weather: {body.weather_summary.strip()}")

    if plants:
        plant_summary = "; ".join(
            f"{p.get('name')} ({p.get('crop_type')}, status: {p.get('health_status')}, plot: {p.get('plot_location') or 'n/a'})"
            for p in plants[:10]
        )
        context_lines.append(f"Tracked Plants ({len(plants)}): {plant_summary}")
    else:
        context_lines.append("Tracked Plants: None yet.")

    if diseases:
        disease_summary = "; ".join(
            f"{d.get('disease_name')} ({d.get('severity')} severity, {d.get('affected_area_pct') or 0}% area)"
            for d in diseases[:8]
        )
        context_lines.append(f"Recent Disease Detections: {disease_summary}")
    elif scans:
        context_lines.append(f"Recent Scans ({len(scans)}): No active diseases recorded.")
    else:
        context_lines.append("Recent Scans: None yet.")

    result = chat_with_agronomist(
        message=body.message.strip(),
        farm_context="\n".join(context_lines),
        settings=settings,
        previous_interaction_id=body.previous_interaction_id,
        history=[item.model_dump() for item in body.history],
        language=body.language,
    )

    return AIChatResponse(
        reply=result["reply"],
        interaction_id=result.get("interaction_id"),
        model_used=result["model_used"],
        context_plants_count=len(plants),
        context_scans_count=len(scans),
    )
