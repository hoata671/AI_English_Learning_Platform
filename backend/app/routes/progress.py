from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_current_user, get_db
from app.schemas.progress import ProgressSummary
from app.schemas.user import UserPublic
from app.services.progress_service import get_user_progress


router = APIRouter(prefix="/progress", tags=["Progress"])


@router.get("/{user_id}", response_model=ProgressSummary)
async def get_progress(
    user_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    role = getattr(current_user.role, "value", current_user.role)
    if current_user.id != user_id and role not in {"admin", "instructor"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to view this progress")

    return await get_user_progress(db, user_id)
