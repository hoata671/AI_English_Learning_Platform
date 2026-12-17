from pydantic import BaseModel

from app.schemas.activity import ActivityLogRead


class AnalyticsSummary(BaseModel):
    totalUsers: int
    totalLearners: int
    activeUsers: int
    totalLessons: int
    totalExercises: int
    totalSubmissions: int
    totalAIInteractions: int
    averageScore: float
    averageCompletionRate: float
    participationRate: float
    recentActivities: list[ActivityLogRead] = []
