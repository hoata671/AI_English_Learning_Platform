from enum import Enum

from bson import ObjectId


class ExerciseType(str, Enum):
    multiple_choice = "multiple-choice"
    essay = "essay"


class FeedbackType(str, Enum):
    ai = "ai"
    manual = "manual"


def build_exercise_document(
    lesson_id: str,
    question: str,
    exercise_type: ExerciseType,
    options: list[str],
    answer: str,
    feedback_type: FeedbackType,
    manual_feedback: str = "",
) -> dict:
    return {
        "lessonId": ObjectId(lesson_id),
        "question": question.strip(),
        "type": exercise_type.value,
        "options": options,
        "answer": answer.strip(),
        "feedbackType": feedback_type.value,
        "manualFeedback": manual_feedback.strip(),
    }

