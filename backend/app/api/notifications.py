from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.core.auth import AuthContext, get_auth_context
from app.core.config import Settings, get_settings
from app.schemas.domain import NotificationResponse
from app.services.supabase_service import (
    postgrest_delete,
    postgrest_select,
    postgrest_update,
)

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
    "/read-all",
    response_model=list[NotificationResponse],
    summary="Mark all user notifications as read",
)
def mark_all_notifications_read(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> list[NotificationResponse]:
    rows = postgrest_update(
        "notifications",
        {"user_id": f"eq.{auth.user.id}"},
        {"is_read": True},
        auth.access_token,
        settings,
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


@router.delete(
    "",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Clear all notifications for the current user",
)
def clear_all_notifications(
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> Response:
    postgrest_delete(
        "notifications",
        {"user_id": f"eq.{auth.user.id}"},
        auth.access_token,
        settings,
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.delete(
    "/{notification_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a single notification",
)
def delete_notification(
    notification_id: str,
    auth: AuthContext = Depends(get_auth_context),
    settings: Settings = Depends(get_settings),
) -> Response:
    rows = postgrest_delete(
        "notifications",
        {"id": f"eq.{notification_id}"},
        auth.access_token,
        settings,
    )
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
