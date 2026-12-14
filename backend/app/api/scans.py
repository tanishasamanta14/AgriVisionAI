from collections import defaultdict

from fastapi import APIRouter, Depends, status

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import DiseaseRecordResponse, ScanCreateRequest, ScanResponse
from app.services.supabase_service import postgrest_insert, postgrest_select

router = APIRouter(prefix="/scans", tags=["Scans"])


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
    summary="Record a scan submission (awaiting AI model integration)",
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
            },
            auth.access_token,
            settings,
        )

    return ScanResponse(**created_scan, diseases=[])
