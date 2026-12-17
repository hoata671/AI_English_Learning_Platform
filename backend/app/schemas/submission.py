from datetime import datetime

from pydantic import BaseModel, Field


class SubmissionCreate(BaseModel):
    exerciseId: str
    userAnswer: str = Field(..., min_length=1)


class SubmissionRead(BaseModel):
    id: str
    userId: str
    exerciseId: str
    userAnswer: str
    score: int
    feedback: str
    aiExplanation: str = ""
    progressSnapshot: int = 0
    scoreUpdatedBy: str | None = None
    scoreUpdateNote: str = ""
    submittedAt: datetime
    updatedAt: datetime | None = None


class LearningResultRead(SubmissionRead):
    learnerName: str | None = None
    lessonId: str | None = None
    lessonTitle: str | None = None
    exerciseQuestion: str | None = None


class ScoreUpdateRequest(BaseModel):
    score: int = Field(..., ge=0, le=100)
    note: str = Field(default="", max_length=500)
