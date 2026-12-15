from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.rbac import CurrentUser, get_current_user
from app.db.session import get_db
from app.schemas.notification import NotificationListResponse, NotificationResponse
from app.services import notification_service
from pydantic import BaseModel

router = APIRouter(prefix="/notifications", tags=["Notifications"])


class UnreadCountResponse(BaseModel):
    unread_count: int


@router.get("/unread-count", response_model=UnreadCountResponse)
def get_unread_count(
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user),
):
    count = notification_service.get_unread_count(db, current_user)
    return UnreadCountResponse(unread_count=count)


@router.get("", response_model=NotificationListResponse)
def list_notifications(
    unread_only: bool = False,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user),
):
    rows = notification_service.list_notifications(db, current_user, unread_only)
    return NotificationListResponse(notifications=rows)


@router.put("/mark-all-read", response_model=UnreadCountResponse)
def mark_all_read(
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user),
):
    notification_service.mark_all_read(db, current_user)
    return UnreadCountResponse(unread_count=notification_service.get_unread_count(db, current_user))


@router.put("/{notification_id}/read", response_model=NotificationResponse)
def mark_read(
    notification_id: str,
    db: Session = Depends(get_db),
    current_user: CurrentUser = Depends(get_current_user),
):
    return notification_service.mark_read(db, current_user, notification_id)
