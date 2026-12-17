from fastapi import APIRouter, Depends, Response, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_current_user, get_db, require_admin
from app.schemas.lesson import LessonCreate, LessonRead, LessonUpdate, LessonWithExercises
from app.schemas.user import UserPublic
from app.services.activity_service import create_activity_log
from app.services.lesson_service import (
    create_lesson,
    delete_lesson,
    get_lesson_detail,
    list_lessons,
    update_lesson,
)


router = APIRouter(prefix="/lessons", tags=["Lessons"])


@router.get("", response_model=list[LessonRead])
async def get_lessons(db: AsyncIOMotorDatabase = Depends(get_db)):
    return await list_lessons(db)


@router.get("/{lesson_id}", response_model=LessonWithExercises)
async def get_lesson(
    lesson_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    lesson = await get_lesson_detail(db, lesson_id)
    await create_activity_log(db, current_user.id, "lesson", f"Viewed lesson {lesson_id}")
    return lesson


@router.post("", response_model=LessonRead, status_code=status.HTTP_201_CREATED)
async def post_lesson(
    payload: LessonCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await create_lesson(db, payload, created_by=current_user.id)


@router.put("/{lesson_id}", response_model=LessonRead)
async def put_lesson(
    lesson_id: str,
    payload: LessonUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await update_lesson(db, lesson_id, payload)


@router.delete("/{lesson_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_lesson(
    lesson_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    await delete_lesson(db, lesson_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
