from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo.errors import ConfigurationError, ConnectionFailure, ServerSelectionTimeoutError

from app.config.settings import settings


client: AsyncIOMotorClient | None = None
database: AsyncIOMotorDatabase | None = None


async def connect_to_mongo() -> None:
    global client, database
    try:
        client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=8000)
        database = client[settings.mongodb_db_name]
        await ping_database()
        await ensure_database_indexes()
    except (ConfigurationError, ConnectionFailure, ServerSelectionTimeoutError) as exc:
        client = None
        database = None
        raise RuntimeError(f"Could not connect to MongoDB Atlas: {exc}") from exc


async def close_mongo_connection() -> None:
    global client, database
    if client is not None:
        client.close()
    client = None
    database = None


def get_database() -> AsyncIOMotorDatabase:
    if database is None:
        raise RuntimeError("MongoDB connection has not been initialized")
    return database


async def ping_database() -> dict:
    if database is None:
        raise RuntimeError("MongoDB connection has not been initialized")

    await database.command("ping")
    return {"status": "ok", "database": database.name}


async def ensure_database_indexes() -> None:
    if database is None:
        raise RuntimeError("MongoDB connection has not been initialized")

    await database["users"].create_index("email", unique=True)
    await database["users"].create_index("name")
    await database["lessons"].create_index([("createdAt", -1)])
    await database["lessons"].create_index("title")
    await database["exercises"].create_index("lessonId")
    await database["exercises"].create_index("question")
    await database["submissions"].create_index([("userId", 1), ("submittedAt", -1)])
    await database["submissions"].create_index([("userId", 1), ("exerciseId", 1)])
    await database["submissions"].create_index("exerciseId")
    await database["submissions"].create_index("scoreUpdatedBy")
    await database["progress"].create_index([("userId", 1), ("lessonId", 1)], unique=True)
    await database["progress"].create_index("completionRate")
    await database["activity_logs"].create_index([("type", 1), ("createdAt", -1)])
    await database["activity_logs"].create_index([("userId", 1), ("createdAt", -1)])
    await database["ai_conversations"].create_index([("userId", 1), ("createdAt", -1)])
    await database["ai_conversations"].create_index("context")
    await database["notifications"].create_index([("userId", 1), ("createdAt", -1)])
    await database["notifications"].create_index([("userId", 1), ("isRead", 1)])
