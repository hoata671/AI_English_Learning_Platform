from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.exercise import ExerciseType, build_exercise_document
from app.models.submission import build_submission_document
from app.schemas.exercise import (
    ExerciseCreate,
    ExercisePublic,
    ExerciseRead,
    ExerciseSubmit,
    ExerciseUpdate,
    SubmissionResult,
)
from app.schemas.submission import SubmissionRead
from app.services.activity_service import create_activity_log
from app.services.lesson_service import get_lesson_by_id, serialize_exercise_public
from app.services.progress_service import recalculate_lesson_progress
from app.utils.object_id import object_id_to_str, to_object_id


def serialize_exercise(document: dict) -> ExerciseRead:
    return ExerciseRead(
        id=object_id_to_str(document["_id"]),
        lessonId=object_id_to_str(document["lessonId"]),
        question=document["question"],
        type=document["type"],
        options=document.get("options", []),
        answer=document["answer"],
        feedbackType=document.get("feedbackType", "manual"),
        manualFeedback=document.get("manualFeedback", ""),
    )


def serialize_submission(document: dict) -> SubmissionRead:
    return SubmissionRead(
        id=object_id_to_str(document["_id"]),
        userId=object_id_to_str(document["userId"]),
        exerciseId=object_id_to_str(document["exerciseId"]),
        userAnswer=document["userAnswer"],
        score=document["score"],
        feedback=document["feedback"],
        aiExplanation=document.get("aiExplanation", ""),
        progressSnapshot=document.get("progressSnapshot", 0),
        scoreUpdatedBy=object_id_to_str(document["scoreUpdatedBy"]) if document.get("scoreUpdatedBy") else None,
        scoreUpdateNote=document.get("scoreUpdateNote", ""),
        submittedAt=document["submittedAt"],
        updatedAt=document.get("updatedAt"),
    )


async def ensure_exercise_exists(db: AsyncIOMotorDatabase, exercise_id: str) -> dict:
    try:
        object_id = to_object_id(exercise_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid exercise id")

    exercise = await db["exercises"].find_one({"_id": object_id})
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercise not found")

    return exercise


async def list_exercises(db: AsyncIOMotorDatabase, lesson_id: str | None = None) -> list[ExerciseRead]:
    query = {}
    if lesson_id:
        try:
            query["lessonId"] = to_object_id(lesson_id)
        except ValueError:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid lesson id")

    cursor = db["exercises"].find(query)
    return [serialize_exercise(document) async for document in cursor]


async def get_exercise_public(db: AsyncIOMotorDatabase, exercise_id: str) -> ExercisePublic:
    exercise = await ensure_exercise_exists(db, exercise_id)
    return serialize_exercise_public(exercise)


async def create_exercise(db: AsyncIOMotorDatabase, payload: ExerciseCreate) -> ExerciseRead:
    await get_lesson_by_id(db, payload.lessonId)

    if payload.type == ExerciseType.multiple_choice and len(payload.options) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Multiple-choice exercises require at least two options",
        )

    if payload.type == ExerciseType.multiple_choice and payload.answer.strip() not in payload.options:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The correct answer must match one of the options",
        )

    document = build_exercise_document(
        lesson_id=payload.lessonId,
        question=payload.question,
        exercise_type=payload.type,
        options=payload.options,
        answer=payload.answer,
        feedback_type=payload.feedbackType,
        manual_feedback=payload.manualFeedback,
    )
    result = await db["exercises"].insert_one(document)
    created_exercise = await db["exercises"].find_one({"_id": result.inserted_id})
    return serialize_exercise(created_exercise)


async def update_exercise(db: AsyncIOMotorDatabase, exercise_id: str, payload: ExerciseUpdate) -> ExerciseRead:
    await ensure_exercise_exists(db, exercise_id)
    update_data = {key: value for key, value in payload.model_dump(exclude_unset=True).items() if value is not None}

    if "lessonId" in update_data:
        await get_lesson_by_id(db, update_data["lessonId"])
        update_data["lessonId"] = to_object_id(update_data["lessonId"])

    if update_data:
        await db["exercises"].update_one({"_id": to_object_id(exercise_id)}, {"$set": update_data})

    updated_exercise = await ensure_exercise_exists(db, exercise_id)
    return serialize_exercise(updated_exercise)


async def delete_exercise(db: AsyncIOMotorDatabase, exercise_id: str) -> None:
    await ensure_exercise_exists(db, exercise_id)
    await db["exercises"].delete_one({"_id": to_object_id(exercise_id)})


def grade_exercise(exercise: dict, user_answer: str) -> tuple[int, str, bool]:
    normalized_answer = user_answer.strip()
    correct_answer = exercise["answer"].strip()

    if exercise["type"] == ExerciseType.multiple_choice.value:
        is_correct = normalized_answer.casefold() == correct_answer.casefold()
        score = 100 if is_correct else 0
        feedback = exercise.get("manualFeedback") or (
            "Correct answer." if is_correct else f"Incorrect. Correct answer: {correct_answer}"
        )
        return score, feedback, is_correct

    score = 100 if len(normalized_answer.split()) >= 8 else 50
    feedback = exercise.get("manualFeedback") or "Essay submitted. Basic scoring is based on answer completeness."
    return score, feedback, score >= 60


async def submit_exercise(
    db: AsyncIOMotorDatabase,
    exercise_id: str,
    payload: ExerciseSubmit,
    user_id: str,
) -> SubmissionResult:
    exercise = await ensure_exercise_exists(db, exercise_id)
    score, feedback, is_correct = grade_exercise(exercise, payload.userAnswer)
    document = build_submission_document(
        user_id=user_id,
        exercise_id=exercise_id,
        user_answer=payload.userAnswer,
        score=score,
        feedback=feedback,
    )
    result = await db["submissions"].insert_one(document)
    created_submission = await db["submissions"].find_one({"_id": result.inserted_id})
    progress = await recalculate_lesson_progress(db, user_id=user_id, lesson_id=object_id_to_str(exercise["lessonId"]))
    await db["submissions"].update_one(
        {"_id": result.inserted_id},
        {"$set": {"progressSnapshot": progress.completionRate}},
    )
    created_submission = await db["submissions"].find_one({"_id": result.inserted_id})
    await create_activity_log(
        db,
        user_id=user_id,
        activity_type="exercise",
        description=f"Submitted exercise {exercise_id} with score {score}",
    )

    return SubmissionResult(
        id=object_id_to_str(created_submission["_id"]),
        exerciseId=object_id_to_str(created_submission["exerciseId"]),
        userAnswer=created_submission["userAnswer"],
        score=created_submission["score"],
        feedback=created_submission["feedback"],
        isCorrect=is_correct,
        submittedAt=created_submission["submittedAt"],
    )


async def list_user_submissions(db: AsyncIOMotorDatabase, user_id: str) -> list[SubmissionRead]:
    try:
        object_id = to_object_id(user_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid user id")

    cursor = db["submissions"].find({"userId": object_id}).sort("submittedAt", -1)
    return [serialize_submission(document) async for document in cursor]
