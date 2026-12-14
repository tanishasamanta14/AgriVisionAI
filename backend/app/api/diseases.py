from fastapi import APIRouter, Depends

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import (
    DiseaseAnalyticsResponse,
    DiseaseRecordResponse,
    TopDiseaseItem,
)
from app.services.supabase_service import postgrest_select

router = APIRouter(prefix="/diseases", tags=["Diseases"])


@router.get(
    "/analytics",
    response_model=DiseaseAnalyticsResponse,
    summary="Get real disease analytics & high-risk alerts",
)
def get_disease_analytics(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> DiseaseAnalyticsResponse:
    records = postgrest_select(
        "disease_records",
        auth.access_token,
        settings,
        params={
            "select": "id,scan_id,disease_name,severity,confidence,affected_area_pct,detected_at",
            "order": "detected_at.desc",
        },
    )

    if not records:
        return DiseaseAnalyticsResponse(
            has_data=False,
            total_detections=0,
            by_severity={"low": 0, "moderate": 0, "high": 0},
            top_diseases=[],
            recent_alerts=[],
        )

    by_severity = {"low": 0, "moderate": 0, "high": 0}
    severity_rank = {"low": 1, "moderate": 2, "high": 3}
    agg: dict[str, dict[str, object]] = {}

    for rec in records:
        sev = str(rec.get("severity") or "low")
        if sev in by_severity:
            by_severity[sev] += 1

        name = str(rec.get("disease_name") or "Unknown")
        if name not in agg:
            agg[name] = {"count": 0, "highest_severity": sev}
        agg[name]["count"] = int(agg[name]["count"]) + 1
        if severity_rank.get(sev, 0) > severity_rank.get(str(agg[name]["highest_severity"]), 0):
            agg[name]["highest_severity"] = sev

    top_diseases = [
        TopDiseaseItem(
            disease_name=name,
            count=int(info["count"]),
            highest_severity=str(info["highest_severity"]),
        )
        for name, info in sorted(agg.items(), key=lambda p: int(p[1]["count"]), reverse=True)[:5]
    ]

    recent_alerts = [
        DiseaseRecordResponse(**rec)
        for rec in records
        if rec.get("severity") in ("high", "moderate")
    ][:10]

    return DiseaseAnalyticsResponse(
        has_data=True,
        total_detections=len(records),
        by_severity=by_severity,
        top_diseases=top_diseases,
        recent_alerts=recent_alerts,
    )
