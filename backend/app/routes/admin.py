from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_db, require_admin
from app.schemas.analytics import AnalyticsSummary
from app.schemas.user import UserPublic
from app.services.analytics_service import get_analytics_summary


router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/analytics", response_model=AnalyticsSummary)
async def get_admin_analytics(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await get_analytics_summary(db)

