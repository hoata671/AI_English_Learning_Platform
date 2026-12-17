from pydantic import BaseModel


class ProgressRead(BaseModel):
    id: str
    userId: str
    lessonId: str
    lessonTitle: str | None = None
    completionRate: int
    status: str


class ProgressSummary(BaseModel):
    averageCompletionRate: float
    completedLessons: int
    totalLessons: int
    progress: list[ProgressRead]

