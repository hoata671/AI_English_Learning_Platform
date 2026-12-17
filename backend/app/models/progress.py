from bson import ObjectId


def build_progress_document(user_id: str, lesson_id: str, completion_rate: int, status: str) -> dict:
    return {
        "userId": ObjectId(user_id),
        "lessonId": ObjectId(lesson_id),
        "completionRate": completion_rate,
        "status": status,
    }

