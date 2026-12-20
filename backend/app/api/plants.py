from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import PlantCreateRequest, PlantResponse, PlantUpdateRequest
from app.services.supabase_service import (
    postgrest_delete,
    postgrest_insert,
    postgrest_select,
    postgrest_update,
)

router = APIRouter(prefix="/plants", tags=["Plants"])


@router.get("", response_model=list[PlantResponse], summary="List user's plants")
def list_plants(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> list[PlantResponse]:
    rows = postgrest_select(
        "plants",
        auth.access_token,
        settings,
        params={
            "select": "id,user_id,name,crop_type,botanical_name,plot_location,health_status,last_scanned_at,notes,created_at,updated_at",
            "order": "created_at.desc",
        },
    )
    return [PlantResponse(**row) for row in rows]


@router.post(
    "",
    response_model=PlantResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new plant record",
)
def create_plant(
    body: PlantCreateRequest,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> PlantResponse:
    created = postgrest_insert(
        "plants",
        {
            "user_id": auth.user.id,
            "name": body.name.strip(),
            "crop_type": body.crop_type.strip(),
            "botanical_name": body.botanical_name.strip(),
            "plot_location": body.plot_location.strip(),
            "notes": body.notes.strip(),
            "is_demo": bool(auth.user.is_demo),
        },
        auth.access_token,
        settings,
    )
    return PlantResponse(**created)


@router.patch(
    "/{plant_id}",
    response_model=PlantResponse,
    summary="Update a plant record or append care notes",
)
def update_plant(
    plant_id: str,
    body: PlantUpdateRequest,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> PlantResponse:
    updates = {
        k: v.strip()
        for k, v in body.model_dump(exclude_none=True).items()
    }
    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No plant fields provided to update.",
        )

    rows = postgrest_update(
        "plants",
        {"id": f"eq.{plant_id}"},
        updates,
        auth.access_token,
        settings,
    )
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plant record not found.",
        )
    return PlantResponse(**rows[0])


@router.delete(
    "/{plant_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a plant record",
)
def delete_plant(
    plant_id: str,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> None:
    deleted = postgrest_delete(
        "plants",
        {"id": f"eq.{plant_id}"},
        auth.access_token,
        settings,
    )
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plant record not found.",
        )
