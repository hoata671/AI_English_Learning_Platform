from datetime import datetime, timezone

from bson import ObjectId


def build_notification_document(
    user_id: str,
    notification_type: str,
    title: str,
    message: str,
    related_result_id: str | None = None,
) -> dict:
    return {
        "userId": ObjectId(user_id),
        "type": notification_type,
        "title": title,
        "message": message,
        "relatedResultId": ObjectId(related_result_id) if related_result_id else None,
        "isRead": False,
        "createdAt": datetime.now(timezone.utc),
    }
