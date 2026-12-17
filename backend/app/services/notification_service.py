from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.notification import build_notification_document
from app.schemas.notification import NotificationRead
from app.utils.object_id import object_id_to_str
from app.utils.object_id import to_object_id


def serialize_notification(document: dict) -> NotificationRead:
    return NotificationRead(
        id=object_id_to_str(document["_id"]),
        userId=object_id_to_str(document["userId"]),
        type=document["type"],
        title=document["title"],
        message=document["message"],
        relatedResultId=object_id_to_str(document["relatedResultId"]) if document.get("relatedResultId") else None,
        isRead=document.get("isRead", False),
        createdAt=document["createdAt"],
    )


async def create_notification(
    db: AsyncIOMotorDatabase,
    user_id: str,
    notification_type: str,
    title: str,
    message: str,
    related_result_id: str | None = None,
) -> NotificationRead:
    document = build_notification_document(user_id, notification_type, title, message, related_result_id)
    result = await db["notifications"].insert_one(document)
    created = await db["notifications"].find_one({"_id": result.inserted_id})
    return serialize_notification(created)


async def list_user_notifications(db: AsyncIOMotorDatabase, user_id: str) -> list[NotificationRead]:
    cursor = db["notifications"].find({"userId": to_object_id(user_id)}).sort("createdAt", -1).limit(20)
    return [serialize_notification(document) async for document in cursor]


async def mark_all_notifications_read(db: AsyncIOMotorDatabase, user_id: str) -> None:
    await db["notifications"].update_many(
        {"userId": to_object_id(user_id), "isRead": False},
        {"$set": {"isRead": True}},
    )


async def mark_notification_read(db: AsyncIOMotorDatabase, user_id: str, notification_id: str) -> NotificationRead:
    await db["notifications"].update_one(
        {"_id": to_object_id(notification_id), "userId": to_object_id(user_id)},
        {"$set": {"isRead": True}},
    )
    document = await db["notifications"].find_one({"_id": to_object_id(notification_id), "userId": to_object_id(user_id)})
    return serialize_notification(document)
