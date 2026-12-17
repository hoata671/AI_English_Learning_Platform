from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.user import build_user_document
from app.models.user import UserRole
from app.schemas.user import UserLogin, UserPublic, UserRegister
from app.utils.security import hash_password, verify_password


def serialize_user(document: dict) -> UserPublic:
    return UserPublic(
        id=str(document["_id"]),
        name=document["name"],
        email=document["email"],
        role=document["role"],
        createdAt=document["createdAt"],
    )


async def register_user(db: AsyncIOMotorDatabase, payload: UserRegister) -> UserPublic:
    users = db["users"]
    normalized_email = payload.email.lower()
    existing_user = await users.find_one({"email": normalized_email})

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    user_document = build_user_document(
        name=payload.name.strip(),
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        role=UserRole.user,
    )
    result = await users.insert_one(user_document)
    created_user = await users.find_one({"_id": result.inserted_id})
    return serialize_user(created_user)


async def authenticate_user(db: AsyncIOMotorDatabase, payload: UserLogin) -> UserPublic:
    user = await db["users"].find_one({"email": payload.email.lower()})

    if not user or not verify_password(payload.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    return serialize_user(user)
