from datetime import datetime, timezone

from bson import ObjectId


def build_lesson_document(
    title: str,
    content: str,
    level: str,
    created_by: str,
    youtube_url: str | None = "",
) -> dict:
    return {
        "title": title.strip(),
        "content": content.strip(),
        "level": level,
        "youtubeUrl": youtube_url.strip() if youtube_url else "",
        "createdBy": ObjectId(created_by),
        "createdAt": datetime.now(timezone.utc),
    }
