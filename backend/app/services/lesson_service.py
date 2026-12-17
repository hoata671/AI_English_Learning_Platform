from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.lesson import build_lesson_document
from app.schemas.exercise import ExercisePublic
from app.schemas.lesson import LessonCreate, LessonRead, LessonUpdate, LessonWithExercises
from app.utils.object_id import object_id_to_str, to_object_id


def serialize_lesson(document: dict) -> LessonRead:
    return LessonRead(
        id=object_id_to_str(document["_id"]),
        title=document["title"],
        content=document["content"],
        level=document["level"],
        youtubeUrl=document.get("youtubeUrl", ""),
        createdBy=object_id_to_str(document["createdBy"]),
        createdAt=document["createdAt"],
    )


def serialize_exercise_public(document: dict) -> ExercisePublic:
    return ExercisePublic(
        id=object_id_to_str(document["_id"]),
        lessonId=object_id_to_str(document["lessonId"]),
        question=document["question"],
        type=document["type"],
        options=document.get("options", []),
        feedbackType=document.get("feedbackType", "manual"),
        manualFeedback=document.get("manualFeedback", ""),
    )


async def list_lessons(db: AsyncIOMotorDatabase) -> list[LessonRead]:
    cursor = db["lessons"].find().sort("createdAt", -1)
    return [serialize_lesson(document) async for document in cursor]


async def get_lesson_by_id(db: AsyncIOMotorDatabase, lesson_id: str) -> LessonRead:
    try:
        object_id = to_object_id(lesson_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid lesson id")

    lesson = await db["lessons"].find_one({"_id": object_id})
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    return serialize_lesson(lesson)


async def get_lesson_detail(db: AsyncIOMotorDatabase, lesson_id: str) -> LessonWithExercises:
    lesson = await get_lesson_by_id(db, lesson_id)
    cursor = db["exercises"].find({"lessonId": to_object_id(lesson_id)})
    exercises = [serialize_exercise_public(document) async for document in cursor]
    return LessonWithExercises(**lesson.model_dump(), exercises=exercises)


async def create_lesson(db: AsyncIOMotorDatabase, payload: LessonCreate, created_by: str) -> LessonRead:
    document = build_lesson_document(
        title=payload.title,
        content=payload.content,
        level=payload.level,
        created_by=created_by,
        youtube_url=payload.youtubeUrl,
    )
    result = await db["lessons"].insert_one(document)
    created_lesson = await db["lessons"].find_one({"_id": result.inserted_id})
    return serialize_lesson(created_lesson)


async def update_lesson(db: AsyncIOMotorDatabase, lesson_id: str, payload: LessonUpdate) -> LessonRead:
    await get_lesson_by_id(db, lesson_id)
    update_data = {key: value for key, value in payload.model_dump(exclude_unset=True).items() if value is not None}

    if update_data:
        await db["lessons"].update_one({"_id": to_object_id(lesson_id)}, {"$set": update_data})

    return await get_lesson_by_id(db, lesson_id)


async def delete_lesson(db: AsyncIOMotorDatabase, lesson_id: str) -> None:
    await get_lesson_by_id(db, lesson_id)
    object_id = to_object_id(lesson_id)
    await db["exercises"].delete_many({"lessonId": object_id})
    await db["lessons"].delete_one({"_id": object_id})
