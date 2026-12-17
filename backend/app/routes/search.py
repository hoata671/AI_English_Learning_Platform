from fastapi import APIRouter, Depends, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_current_user, get_db
from app.schemas.search import SearchResponse
from app.schemas.user import UserPublic
from app.services.search_service import search_all


router = APIRouter(prefix="/search", tags=["Search"])


@router.get("", response_model=SearchResponse)
async def search(
    q: str = Query(..., min_length=1, max_length=100),
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    return await search_all(db, q, current_user)

