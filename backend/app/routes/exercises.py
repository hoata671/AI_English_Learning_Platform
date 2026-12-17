from fastapi import APIRouter, Depends, Query, Response, status
from fastapi import HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.dependencies import get_current_user, get_db, require_admin
from app.schemas.exercise import ExerciseCreate, ExercisePublic, ExerciseRead, ExerciseSubmit, ExerciseUpdate, SubmissionResult
from app.schemas.submission import SubmissionCreate, SubmissionRead
from app.schemas.user import UserPublic
from app.services.exercise_service import (
    create_exercise,
    delete_exercise,
    get_exercise_public,
    list_exercises,
    list_user_submissions,
    submit_exercise,
    update_exercise,
)


router = APIRouter(tags=["Exercises"])


@router.get("/exercises", response_model=list[ExerciseRead])
async def get_exercises(
    lesson_id: str | None = Query(default=None, alias="lessonId"),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    return await list_exercises(db, lesson_id=lesson_id)


@router.get("/exercises/{exercise_id}", response_model=ExercisePublic)
async def get_exercise(exercise_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    return await get_exercise_public(db, exercise_id)


@router.post("/exercises", response_model=ExerciseRead, status_code=status.HTTP_201_CREATED)
async def post_exercise(
    payload: ExerciseCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await create_exercise(db, payload)


@router.put("/exercises/{exercise_id}", response_model=ExerciseRead)
async def put_exercise(
    exercise_id: str,
    payload: ExerciseUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    return await update_exercise(db, exercise_id, payload)


@router.delete("/exercises/{exercise_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_exercise(
    exercise_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(require_admin),
):
    await delete_exercise(db, exercise_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/exercises/{exercise_id}/submit", response_model=SubmissionResult)
async def post_exercise_submission(
    exercise_id: str,
    payload: ExerciseSubmit,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    return await submit_exercise(db, exercise_id, payload, user_id=current_user.id)


@router.post("/submissions", response_model=SubmissionResult)
async def post_submission(
    payload: SubmissionCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    submit_payload = ExerciseSubmit(userAnswer=payload.userAnswer)
    return await submit_exercise(db, payload.exerciseId, submit_payload, user_id=current_user.id)


@router.get("/submissions/user/{user_id}", response_model=list[SubmissionRead])
async def get_submissions_for_user(
    user_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: UserPublic = Depends(get_current_user),
):
    role = getattr(current_user.role, "value", current_user.role)
    if current_user.id != user_id and role not in {"admin", "instructor"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to view these submissions")

    return await list_user_submissions(db, user_id)
