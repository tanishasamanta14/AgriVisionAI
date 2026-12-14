from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import NotificationResponse
from app.services.supabase_service import postgrest_select, postgrest_update

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get(
    "",
    response_model=list[NotificationResponse],
    summary="List user's notifications",
)
def list_notifications(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> list[NotificationResponse]:
    rows = postgrest_select(
        "notifications",
        auth.access_token,
        settings,
        params={
            "select": "id,scan_id,title,message,severity,is_read,created_at",
            "order": "created_at.desc",
        },
    )
    return [NotificationResponse(**row) for row in rows]


@router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse,
    summary="Mark a notification as read",
)
def mark_notification_read(
    notification_id: str,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> NotificationResponse:
    rows = postgrest_update(
        "notifications",
        {"id": f"eq.{notification_id}"},
        {"is_read": True},
        auth.access_token,
        settings,
    )
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )
    return NotificationResponse(**rows[0])
