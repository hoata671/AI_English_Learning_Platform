from datetime import datetime, timezone

from bson import ObjectId


def build_activity_log_document(user_id: str, activity_type: str, description: str) -> dict:
    return {
        "userId": ObjectId(user_id),
        "type": activity_type,
        "description": description,
        "createdAt": datetime.now(timezone.utc),
    }

