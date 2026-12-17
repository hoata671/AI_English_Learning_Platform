from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.analytics import AnalyticsSummary
from app.services.activity_service import list_recent_activity_logs


async def get_analytics_summary(db: AsyncIOMotorDatabase) -> AnalyticsSummary:
    total_users = await db["users"].count_documents({})
    total_learners = await db["users"].count_documents({"role": "user"})
    total_lessons = await db["lessons"].count_documents({})
    total_exercises = await db["exercises"].count_documents({})
    total_submissions = await db["submissions"].count_documents({})
    total_ai_interactions = await db["ai_conversations"].count_documents({})
    active_users = len(await db["activity_logs"].distinct("userId"))

    score_result = await db["submissions"].aggregate([{"$group": {"_id": None, "average": {"$avg": "$score"}}}]).to_list(1)
    progress_result = await db["progress"].aggregate(
        [{"$group": {"_id": None, "average": {"$avg": "$completionRate"}}}]
    ).to_list(1)
    participation_rate = round((active_users / total_users) * 100, 1) if total_users else 0
    recent_activities = await list_recent_activity_logs(db, limit=10)

    return AnalyticsSummary(
        totalUsers=total_users,
        totalLearners=total_learners,
        activeUsers=active_users,
        totalLessons=total_lessons,
        totalExercises=total_exercises,
        totalSubmissions=total_submissions,
        totalAIInteractions=total_ai_interactions,
        averageScore=round(score_result[0]["average"], 1) if score_result else 0,
        averageCompletionRate=round(progress_result[0]["average"], 1) if progress_result else 0,
        participationRate=participation_rate,
        recentActivities=recent_activities,
    )
