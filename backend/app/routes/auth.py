from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_current_user, get_db
from app.schemas.user import TokenResponse, UserLogin, UserPublic, UserRegister
from app.services.activity_service import create_activity_log
from app.services.auth_service import authenticate_user, register_user
from app.utils.security import create_access_token


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=201)
async def register(payload: UserRegister, db: AsyncIOMotorDatabase = Depends(get_db)):
    user = await register_user(db, payload)
    token = create_access_token(subject=user.id)
    return TokenResponse(access_token=token, user=user)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin, db: AsyncIOMotorDatabase = Depends(get_db)):
    user = await authenticate_user(db, payload)
    await create_activity_log(db, user.id, "login", "User logged in")
    token = create_access_token(subject=user.id)
    return TokenResponse(access_token=token, user=user)


@router.get("/me", response_model=UserPublic)
async def me(current_user: UserPublic = Depends(get_current_user)):
    return current_user
