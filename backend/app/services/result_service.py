from datetime import datetime, timezone

from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.submission import LearningResultRead, ScoreUpdateRequest
from app.services.notification_service import create_notification
from app.utils.object_id import object_id_to_str, to_object_id


def serialize_result(document: dict, user: dict | None, exercise: dict | None, lesson: dict | None) -> LearningResultRead:
    return LearningResultRead(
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
        learnerName=user["name"] if user else None,
        lessonId=object_id_to_str(lesson["_id"]) if lesson else None,
        lessonTitle=lesson["title"] if lesson else None,
        exerciseQuestion=exercise["question"] if exercise else None,
    )


async def build_result_read(db: AsyncIOMotorDatabase, document: dict) -> LearningResultRead:
    user = await db["users"].find_one({"_id": document["userId"]}, {"name": 1})
    exercise = await db["exercises"].find_one({"_id": document["exerciseId"]})
    lesson = None
    if exercise:
        lesson = await db["lessons"].find_one({"_id": exercise["lessonId"]}, {"title": 1})
    return serialize_result(document, user, exercise, lesson)


async def list_results(db: AsyncIOMotorDatabase, user_id: str | None = None) -> list[LearningResultRead]:
    query = {"userId": to_object_id(user_id)} if user_id else {}
    cursor = db["submissions"].find(query).sort("submittedAt", -1)
    results: list[LearningResultRead] = []
    async for document in cursor:
        results.append(await build_result_read(db, document))
    return results


async def get_result_document(db: AsyncIOMotorDatabase, result_id: str) -> dict:
    try:
        object_id = to_object_id(result_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid result id")

    document = await db["submissions"].find_one({"_id": object_id})
    if not document:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Result not found")

    return document


async def delete_result(db: AsyncIOMotorDatabase, result_id: str) -> None:
    document = await get_result_document(db, result_id)
    await db["submissions"].delete_one({"_id": document["_id"]})


async def update_result_score(
    db: AsyncIOMotorDatabase,
    result_id: str,
    payload: ScoreUpdateRequest,
    updated_by: str,
) -> LearningResultRead:
    document = await get_result_document(db, result_id)
    await db["submissions"].update_one(
        {"_id": document["_id"]},
        {
            "$set": {
                "score": payload.score,
                "scoreUpdatedBy": to_object_id(updated_by),
                "scoreUpdateNote": payload.note,
                "updatedAt": datetime.now(timezone.utc),
            }
        },
    )
    updated_document = await get_result_document(db, result_id)
    result = await build_result_read(db, updated_document)
    await create_notification(
        db,
        user_id=object_id_to_str(updated_document["userId"]),
        notification_type="score_update",
        title="Score updated",
        message=f"{result.exerciseQuestion or 'Exercise'} - New score: {round(payload.score / 10)}/10",
        related_result_id=result_id,
    )
    return result
