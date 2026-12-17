from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.ai_conversation import build_ai_conversation_document


async def save_ai_conversation(
    db: AsyncIOMotorDatabase,
    user_id: str,
    messages: list[dict],
    context: str,
) -> None:
    document = build_ai_conversation_document(user_id, messages, context)
    await db["ai_conversations"].insert_one(document)

