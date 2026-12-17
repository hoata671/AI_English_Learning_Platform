from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.user import build_user_document
from app.schemas.user import UserCreate, UserPublic, UserUpdate
from app.services.auth_service import serialize_user
from app.utils.object_id import to_object_id
from app.utils.security import hash_password


async def list_users(db: AsyncIOMotorDatabase) -> list[UserPublic]:
    cursor = db["users"].find().sort("createdAt", -1)
    return [serialize_user(document) async for document in cursor]


async def get_user_by_id(db: AsyncIOMotorDatabase, user_id: str) -> UserPublic:
    try:
        object_id = to_object_id(user_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid user id")

    user = await db["users"].find_one({"_id": object_id})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return serialize_user(user)


async def create_user(db: AsyncIOMotorDatabase, payload: UserCreate) -> UserPublic:
    normalized_email = payload.email.lower()
    existing_user = await db["users"].find_one({"email": normalized_email})
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")

    document = build_user_document(
        name=payload.name,
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        role=payload.role,
    )
    result = await db["users"].insert_one(document)
    created_user = await db["users"].find_one({"_id": result.inserted_id})
    return serialize_user(created_user)


async def update_user(db: AsyncIOMotorDatabase, user_id: str, payload: UserUpdate) -> UserPublic:
    await get_user_by_id(db, user_id)
    update_data = {key: value for key, value in payload.model_dump(exclude_unset=True).items() if value is not None}

    if "email" in update_data:
        update_data["email"] = str(update_data["email"]).lower()
        existing_user = await db["users"].find_one({"email": update_data["email"], "_id": {"$ne": to_object_id(user_id)}})
        if existing_user:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")

    if "password" in update_data:
        update_data["password"] = hash_password(update_data["password"])

    if "role" in update_data:
        update_data["role"] = update_data["role"].value

    if update_data:
        await db["users"].update_one({"_id": to_object_id(user_id)}, {"$set": update_data})

    return await get_user_by_id(db, user_id)


async def delete_user(db: AsyncIOMotorDatabase, user_id: str) -> None:
    await get_user_by_id(db, user_id)
    object_id = to_object_id(user_id)
    await db["submissions"].delete_many({"userId": object_id})
    await db["progress"].delete_many({"userId": object_id})
    await db["users"].delete_one({"_id": object_id})

