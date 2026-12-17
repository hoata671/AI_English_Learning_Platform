from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.progress import build_progress_document
from app.schemas.progress import ProgressRead, ProgressSummary
from app.utils.object_id import object_id_to_str, to_object_id


def serialize_progress(document: dict, lesson_title: str | None = None) -> ProgressRead:
    return ProgressRead(
        id=object_id_to_str(document["_id"]),
        userId=object_id_to_str(document["userId"]),
        lessonId=object_id_to_str(document["lessonId"]),
        lessonTitle=lesson_title,
        completionRate=document["completionRate"],
        status=document["status"],
    )


async def recalculate_lesson_progress(db: AsyncIOMotorDatabase, user_id: str, lesson_id: str) -> ProgressRead:
    user_object_id = to_object_id(user_id)
    lesson_object_id = to_object_id(lesson_id)

    lesson = await db["lessons"].find_one({"_id": lesson_object_id})
    total_exercises = await db["exercises"].count_documents({"lessonId": lesson_object_id})

    if total_exercises == 0:
        completion_rate = 0
    else:
        exercise_ids = [
            document["_id"] async for document in db["exercises"].find({"lessonId": lesson_object_id}, {"_id": 1})
        ]
        completed_exercises = await db["submissions"].distinct(
            "exerciseId",
            {"userId": user_object_id, "exerciseId": {"$in": exercise_ids}},
        )
        completion_rate = round((len(completed_exercises) / total_exercises) * 100)

    status = "completed" if completion_rate >= 100 and total_exercises > 0 else "in-progress"
    progress_document = build_progress_document(user_id, lesson_id, completion_rate, status)

    await db["progress"].update_one(
        {"userId": user_object_id, "lessonId": lesson_object_id},
        {"$set": progress_document},
        upsert=True,
    )
    progress = await db["progress"].find_one({"userId": user_object_id, "lessonId": lesson_object_id})
    return serialize_progress(progress, lesson_title=lesson["title"] if lesson else None)


async def get_user_progress(db: AsyncIOMotorDatabase, user_id: str) -> ProgressSummary:
    user_object_id = to_object_id(user_id)
    total_lessons = await db["lessons"].count_documents({})
    progress_documents = await db["progress"].find({"userId": user_object_id}).to_list(length=None)
    lesson_ids = [document["lessonId"] for document in progress_documents]
    lesson_documents = await db["lessons"].find({"_id": {"$in": lesson_ids}}, {"title": 1}).to_list(length=None)
    lesson_titles = {document["_id"]: document["title"] for document in lesson_documents}

    progress_items: list[ProgressRead] = []
    for document in progress_documents:
        progress_items.append(serialize_progress(document, lesson_title=lesson_titles.get(document["lessonId"])))

    completed_lessons = len([item for item in progress_items if item.status == "completed"])
    average_completion = (
        round(sum(item.completionRate for item in progress_items) / total_lessons, 1) if total_lessons else 0
    )

    return ProgressSummary(
        averageCompletionRate=average_completion,
        completedLessons=completed_lessons,
        totalLessons=total_lessons,
        progress=progress_items,
    )
