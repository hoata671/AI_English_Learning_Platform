from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.models.exercise import ExerciseType, FeedbackType


class ExerciseBase(BaseModel):
    lessonId: str
    question: str = Field(..., min_length=3)
    type: ExerciseType
    options: list[str] = Field(default_factory=list)
    answer: str = Field(..., min_length=1)
    feedbackType: FeedbackType = FeedbackType.manual
    manualFeedback: str = ""

    @field_validator("options")
    @classmethod
    def validate_options(cls, value: list[str]) -> list[str]:
        return [option.strip() for option in value if option.strip()]


class ExerciseCreate(ExerciseBase):
    pass


class ExerciseUpdate(BaseModel):
    lessonId: str | None = None
    question: str | None = Field(default=None, min_length=3)
    type: ExerciseType | None = None
    options: list[str] | None = None
    answer: str | None = Field(default=None, min_length=1)
    feedbackType: FeedbackType | None = None
    manualFeedback: str | None = None


class ExerciseRead(ExerciseBase):
    id: str


class ExercisePublic(BaseModel):
    id: str
    lessonId: str
    question: str
    type: ExerciseType
    options: list[str] = Field(default_factory=list)
    feedbackType: FeedbackType
    manualFeedback: str = ""


class ExerciseSubmit(BaseModel):
    userAnswer: str = Field(..., min_length=1)


class SubmissionResult(BaseModel):
    id: str
    exerciseId: str
    userAnswer: str
    score: int
    feedback: str
    isCorrect: bool
    submittedAt: datetime
