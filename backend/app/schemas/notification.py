from datetime import datetime

from pydantic import BaseModel


class NotificationRead(BaseModel):
    id: str
    userId: str
    type: str
    title: str
    message: str
    relatedResultId: str | None = None
    isRead: bool
    createdAt: datetime
