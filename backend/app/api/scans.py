import base64
from collections import defaultdict
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import (
    DiseaseRecordResponse,
    RecommendationResponse,
    ScanAnalyzeRequest,
    ScanAnalyzeResponse,
    ScanCreateRequest,
    ScanResponse,
)
from app.services.ai.gemini_service import analyze_leaf_image
from app.services.supabase_service import (
    postgrest_insert,
    postgrest_select,
    postgrest_update,
)

router = APIRouter(prefix="/scans", tags=["Scans"])

MAX_ANALYZE_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_RECOMMENDATION_CATEGORIES = {
    "preventive_care",
    "treatment",
    "irrigation",
    "monitoring",
    "weather_advisory",
}


def _normalize_recommendation_category(raw: str) -> str:
    cleaned = raw.strip().lower().replace(" ", "_")
    if cleaned in ALLOWED_RECOMMENDATION_CATEGORIES:
        return cleaned
    if cleaned in ("prevention", "preventive", "nutrition", "care"):
        return "preventive_care"
    if cleaned in ("weather", "climate"):
        return "weather_advisory"
    return "monitoring"


def _map_severity_to_plant_health(overall_severity: str, is_healthy: bool) -> str:
    if is_healthy or overall_severity == "healthy":
        return "healthy"
    if overall_severity == "high":
        return "high_risk"
    return "moderate_risk"


@router.get("", response_model=list[ScanResponse], summary="List user's plant scans")
def list_scans(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> list[ScanResponse]:
    scans = postgrest_select(
        "plant_scans",
        auth.access_token,
        settings,
        params={
            "select": "id,user_id,plant_id,crop_identified,is_healthy,overall_severity,model_status,ai_confidence,notes,scanned_at,created_at",
            "order": "scanned_at.desc",
        },
    )
    if not scans:
        return []

    plants = postgrest_select(
        "plants",
        auth.access_token,
        settings,
        params={"select": "id,name"},
    )
    plant_names = {str(p["id"]): str(p["name"]) for p in plants}

    diseases = postgrest_select(
        "disease_records",
        auth.access_token,
        settings,
        params={
            "select": "id,scan_id,disease_name,severity,confidence,affected_area_pct,detected_at",
            "order": "detected_at.desc",
        },
    )
    diseases_by_scan: dict[str, list[DiseaseRecordResponse]] = defaultdict(list)
    for rec in diseases:
        diseases_by_scan[str(rec["scan_id"])].append(DiseaseRecordResponse(**rec))

    return [
        ScanResponse(
            **scan,
            plant_name=plant_names.get(str(scan.get("plant_id"))) if scan.get("plant_id") else None,
            diseases=diseases_by_scan.get(str(scan["id"]), []),
        )
        for scan in scans
    ]


@router.post(
    "",
    response_model=ScanResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Record a scan submission without immediate AI inference",
)
def create_scan(
    body: ScanCreateRequest,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> ScanResponse:
    """Persist scan metadata without fabricating AI predictions."""
    created_scan = postgrest_insert(
        "plant_scans",
        {
            "user_id": auth.user.id,
            "plant_id": body.plant_id,
            "crop_identified": None,
            "is_healthy": None,
            "overall_severity": "pending",
            "model_status": "awaiting_model",
            "ai_confidence": None,
            "notes": body.notes.strip(),
            "is_demo": bool(auth.user.is_demo),
        },
        auth.access_token,
        settings,
    )

    if body.storage_path and body.mime_type and body.file_size_bytes:
        postgrest_insert(
            "scan_images",
            {
                "scan_id": created_scan["id"],
                "user_id": auth.user.id,
                "storage_bucket": "plant-scans",
                "storage_path": body.storage_path,
                "mime_type": body.mime_type,
                "file_size_bytes": body.file_size_bytes,
                "is_demo": bool(auth.user.is_demo),
            },
            auth.access_token,
            settings,
        )

    return ScanResponse(**created_scan, diseases=[])


@router.post(
    "/analyze",
    response_model=ScanAnalyzeResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Analyze a plant leaf image with Gemini Vision AI and persist results",
)
def analyze_scan(
    body: ScanAnalyzeRequest,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> ScanAnalyzeResponse:
    """Run real Gemini Vision plant disease diagnostics and persist scan, diseases, recommendations, and alerts."""
    raw_b64 = body.image_base64.strip()
    if "," in raw_b64 and raw_b64.startswith("data:"):
        raw_b64 = raw_b64.split(",", 1)[1]

    try:
        image_bytes = base64.b64decode(raw_b64, validate=True)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid base64 image payload.",
        ) from exc

    if not image_bytes or len(image_bytes) > MAX_ANALYZE_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image must be between 1 byte and 10 MB.",
        )

    plant_name = ""
    crop_hint = ""
    if body.plant_id:
        matching_plants = postgrest_select(
            "plants",
            auth.access_token,
            settings,
            params={"select": "id,name,crop_type", "id": f"eq.{body.plant_id}"},
        )
        if matching_plants:
            plant_name = str(matching_plants[0].get("name") or "")
            crop_hint = str(matching_plants[0].get("crop_type") or "")

    diagnosis, model_used = analyze_leaf_image(
        image_bytes=image_bytes,
        mime_type=body.mime_type,
        settings=settings,
        plant_name=plant_name,
        crop_hint=crop_hint,
        notes=body.notes.strip(),
        language=body.language,
    )

    is_demo = bool(auth.user.is_demo)
    notes_combined = body.notes.strip()
    if diagnosis.summary:
        notes_combined = (
            f"{notes_combined}\nAI Summary: {diagnosis.summary}".strip()
            if notes_combined
            else diagnosis.summary
        )

    created_scan = postgrest_insert(
        "plant_scans",
        {
            "user_id": auth.user.id,
            "plant_id": body.plant_id,
            "crop_identified": diagnosis.crop_identified,
            "is_healthy": diagnosis.is_healthy,
            "overall_severity": diagnosis.overall_severity,
            "model_status": "completed",
            "ai_confidence": round(float(diagnosis.confidence), 4),
            "notes": notes_combined[:500],
            "is_demo": is_demo,
        },
        auth.access_token,
        settings,
    )
    scan_id = str(created_scan["id"])

    if body.storage_path and body.mime_type and body.file_size_bytes:
        postgrest_insert(
            "scan_images",
            {
                "scan_id": scan_id,
                "user_id": auth.user.id,
                "storage_bucket": "plant-scans",
                "storage_path": body.storage_path,
                "mime_type": body.mime_type,
                "file_size_bytes": body.file_size_bytes,
                "is_demo": is_demo,
            },
            auth.access_token,
            settings,
        )

    saved_diseases: list[DiseaseRecordResponse] = []
    primary_disease_id: str | None = None
    for disease in diagnosis.diseases:
        rec = postgrest_insert(
            "disease_records",
            {
                "scan_id": scan_id,
                "user_id": auth.user.id,
                "disease_name": disease.disease_name,
                "severity": disease.severity,
                "confidence": round(float(disease.confidence), 4),
                "affected_area_pct": round(float(disease.affected_area_pct), 2),
                "is_demo": is_demo,
            },
            auth.access_token,
            settings,
        )
        saved_diseases.append(DiseaseRecordResponse(**rec))
        if primary_disease_id is None:
            primary_disease_id = str(rec["id"])

    saved_recommendations: list[RecommendationResponse] = []
    for rec_item in diagnosis.recommendations[:4]:
        rec_row = postgrest_insert(
            "recommendations",
            {
                "scan_id": scan_id,
                "disease_record_id": primary_disease_id,
                "user_id": auth.user.id,
                "category": _normalize_recommendation_category(rec_item.category),
                "title": rec_item.title[:160],
                "description": rec_item.description[:800],
                "source": f"gemini:{model_used}",
                "is_completed": False,
                "is_demo": is_demo,
            },
            auth.access_token,
            settings,
        )
        saved_recommendations.append(RecommendationResponse(**rec_row))

    if body.plant_id and diagnosis.is_plant_leaf:
        try:
            postgrest_update(
                "plants",
                {"id": f"eq.{body.plant_id}"},
                {
                    "health_status": _map_severity_to_plant_health(
                        diagnosis.overall_severity, diagnosis.is_healthy
                    ),
                    "last_scanned_at": datetime.now(timezone.utc).isoformat(),
                },
                auth.access_token,
                settings,
            )
        except HTTPException:
            pass

    if diagnosis.is_plant_leaf and not diagnosis.is_healthy and diagnosis.overall_severity in ("moderate", "high"):
        primary_name = saved_diseases[0].disease_name if saved_diseases else "Plant Stress"
        target_label = plant_name or diagnosis.crop_identified
        try:
            postgrest_insert(
                "notifications",
                {
                    "user_id": auth.user.id,
                    "scan_id": scan_id,
                    "title": f"{diagnosis.overall_severity.title()} Risk Alert: {primary_name} on {target_label}",
                    "message": diagnosis.summary[:300],
                    "severity": "high" if diagnosis.overall_severity == "high" else "warning",
                    "is_read": False,
                    "is_demo": is_demo,
                },
                auth.access_token,
                settings,
            )
        except HTTPException:
            pass

    return ScanAnalyzeResponse(
        scan=ScanResponse(
            **created_scan,
            plant_name=plant_name or None,
            diseases=saved_diseases,
        ),
        is_plant_leaf=diagnosis.is_plant_leaf,
        summary=diagnosis.summary,
        recommendations=saved_recommendations,
        model_used=model_used,
    )
