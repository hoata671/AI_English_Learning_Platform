from datetime import datetime

from pydantic import BaseModel


class ActivityLogRead(BaseModel):
    id: str
    userId: str
    type: str
    description: str
    createdAt: datetime

