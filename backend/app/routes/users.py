from fastapi import APIRouter, Depends, HTTPException, Response, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_current_user, get_db, require_admin
from app.schemas.user import UserCreate, UserPublic, UserUpdate
from app.services.user_service import create_user, delete_user, get_user_by_id, list_users, update_user


router = APIRouter(prefix="/users", tags=["Users"])


@router.get("", response_model=list[UserPublic])
async def get_users(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await list_users(db)


@router.get("/{user_id}", response_model=UserPublic)
async def get_user(
    user_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    role = getattr(current_user.role, "value", current_user.role)
    if current_user.id != user_id and role not in {"admin", "instructor"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to view this user")
    return await get_user_by_id(db, user_id)


@router.post("", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
async def post_user(
    payload: UserCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await create_user(db, payload)


@router.put("/{user_id}", response_model=UserPublic)
async def put_user(
    user_id: str,
    payload: UserUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await update_user(db, user_id, payload)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_user(
    user_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    await delete_user(db, user_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
