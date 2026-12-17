from fastapi import APIRouter, Depends, Response, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_current_user, get_db, require_admin
from app.schemas.submission import LearningResultRead, ScoreUpdateRequest
from app.schemas.user import UserPublic
from app.services.result_service import delete_result, list_results, update_result_score


router = APIRouter(prefix="/results", tags=["Learning Results"])


@router.get("", response_model=list[LearningResultRead])
async def get_results(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await list_results(db)


@router.get("/me", response_model=list[LearningResultRead])
async def get_my_results(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    return await list_results(db, user_id=current_user.id)


@router.delete("/{result_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_result(
    result_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    await delete_result(db, result_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{result_id}/score", response_model=LearningResultRead)
async def patch_result_score(
    result_id: str,
    payload: ScoreUpdateRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await update_result_score(db, result_id, payload, updated_by=current_user.id)
