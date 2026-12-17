from datetime import datetime, timezone

from bson import ObjectId


def build_submission_document(
    user_id: str,
    exercise_id: str,
    user_answer: str,
    score: int,
    feedback: str,
) -> dict:
    return {
        "userId": ObjectId(user_id),
        "exerciseId": ObjectId(exercise_id),
        "userAnswer": user_answer,
        "score": score,
        "feedback": feedback,
        "aiExplanation": "",
        "progressSnapshot": 0,
        "scoreUpdatedBy": None,
        "scoreUpdateNote": "",
        "submittedAt": datetime.now(timezone.utc),
        "updatedAt": datetime.now(timezone.utc),
    }

