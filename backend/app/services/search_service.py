import re

from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.search import SearchResponse, SearchResultItem
from app.schemas.user import UserPublic
from app.utils.object_id import object_id_to_str, to_object_id


def build_text_query(keyword: str, fields: list[str]) -> dict:
    escaped = re.escape(keyword.strip())
    regex = {"$regex": escaped, "$options": "i"}
    return {"$or": [{field: regex} for field in fields]}


def is_admin_user(user: UserPublic) -> bool:
    role = getattr(user.role, "value", user.role)
    return role in {"admin", "instructor"}


async def search_all(db: AsyncIOMotorDatabase, keyword: str, current_user: UserPublic) -> SearchResponse:
    keyword = keyword.strip()
    if len(keyword) < 2:
        return SearchResponse()

    admin = is_admin_user(current_user)
    lessons = await search_lessons(db, keyword)
    exercises = await search_exercises(db, keyword)
    results = await search_results(db, keyword, current_user=current_user, admin=admin)
    users = await search_users(db, keyword) if admin else []

    return SearchResponse(lessons=lessons, users=users, exercises=exercises, results=results)


async def search_lessons(db: AsyncIOMotorDatabase, keyword: str) -> list[SearchResultItem]:
    cursor = db["lessons"].find(build_text_query(keyword, ["title", "content", "level"])).sort("createdAt", -1).limit(6)
    return [
        SearchResultItem(
            id=object_id_to_str(document["_id"]),
            title=document["title"],
            description=f"Lesson • {document.get('level', 'General')} • {document.get('content', '')[:80]}",
            type="lesson",
            url=f"/lessons/{object_id_to_str(document['_id'])}",
        )
        async for document in cursor
    ]


async def search_users(db: AsyncIOMotorDatabase, keyword: str) -> list[SearchResultItem]:
    cursor = db["users"].find(build_text_query(keyword, ["name", "email", "role"])).sort("createdAt", -1).limit(6)
    return [
        SearchResultItem(
            id=object_id_to_str(document["_id"]),
            title=document["name"],
            description=f"User • {document.get('email', '')} • {document.get('role', 'user')}",
            type="user",
            url="/admin/users",
        )
        async for document in cursor
    ]


async def search_exercises(db: AsyncIOMotorDatabase, keyword: str) -> list[SearchResultItem]:
    cursor = db["exercises"].find(build_text_query(keyword, ["question", "type", "answer"])).limit(6)
    items: list[SearchResultItem] = []
    async for document in cursor:
        lesson = await db["lessons"].find_one({"_id": document["lessonId"]}, {"title": 1})
        items.append(
            SearchResultItem(
                id=object_id_to_str(document["_id"]),
                title=document["question"][:90],
                description=f"Exercise • {lesson['title'] if lesson else 'Unknown lesson'} • {document.get('type', '')}",
                type="exercise",
                url=f"/exercises/{object_id_to_str(document['_id'])}",
            )
        )
    return items


async def search_results(
    db: AsyncIOMotorDatabase,
    keyword: str,
    current_user: UserPublic,
    admin: bool,
) -> list[SearchResultItem]:
    query = build_text_query(keyword, ["userAnswer", "feedback"])
    if not admin:
        query = {"$and": [{"userId": to_object_id(current_user.id)}, query]}

    cursor = db["submissions"].find(query).sort("submittedAt", -1).limit(8)
    items: list[SearchResultItem] = []
    async for document in cursor:
        exercise = await db["exercises"].find_one({"_id": document["exerciseId"]}, {"question": 1, "lessonId": 1})
        lesson_title = "Unknown lesson"
        if exercise:
            lesson = await db["lessons"].find_one({"_id": exercise["lessonId"]}, {"title": 1})
            lesson_title = lesson["title"] if lesson else lesson_title

        items.append(
            SearchResultItem(
                id=object_id_to_str(document["_id"]),
                title=f"Score {document.get('score', 0)}/100",
                description=f"Result • {lesson_title} • {document.get('userAnswer', '')[:80]}",
                type="result",
                url="/dashboard" if not admin else "/admin",
            )
        )
    return items

