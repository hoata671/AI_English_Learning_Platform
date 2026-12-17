from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.activity import build_activity_log_document
from app.schemas.activity import ActivityLogRead
from app.utils.object_id import object_id_to_str


def serialize_activity_log(document: dict) -> ActivityLogRead:
    return ActivityLogRead(
        id=object_id_to_str(document["_id"]),
        userId=object_id_to_str(document["userId"]),
        type=document["type"],
        description=document["description"],
        createdAt=document["createdAt"],
    )


async def create_activity_log(
    db: AsyncIOMotorDatabase,
    user_id: str,
    activity_type: str,
    description: str,
) -> ActivityLogRead:
    document = build_activity_log_document(user_id, activity_type, description)
    result = await db["activity_logs"].insert_one(document)
    created_log = await db["activity_logs"].find_one({"_id": result.inserted_id})
    return serialize_activity_log(created_log)


async def list_recent_activity_logs(db: AsyncIOMotorDatabase, limit: int = 10) -> list[ActivityLogRead]:
    cursor = db["activity_logs"].find().sort("createdAt", -1).limit(limit)
    return [serialize_activity_log(document) async for document in cursor]

