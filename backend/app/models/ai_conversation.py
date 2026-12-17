from datetime import datetime, timezone

from bson import ObjectId


def build_ai_conversation_document(user_id: str, messages: list[dict], context: str) -> dict:
    return {
        "userId": ObjectId(user_id),
        "messages": messages,
        "context": context,
        "createdAt": datetime.now(timezone.utc),
    }

