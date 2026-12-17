from datetime import datetime
from urllib.parse import urlparse

from pydantic import BaseModel, Field, field_validator


def normalize_youtube_url(value: str | None) -> str | None:
    if value is None:
        return value

    normalized = value.strip()
    if not normalized:
        return ""

    parsed_url = urlparse(normalized)
    hostname = parsed_url.hostname.replace("www.", "") if parsed_url.hostname else ""
    is_standard_youtube = hostname in {"youtube.com", "m.youtube.com"} and (
        parsed_url.path == "/watch" or parsed_url.path.startswith("/embed/")
    )
    is_youtube_url = is_standard_youtube or hostname == "youtu.be"

    if not is_youtube_url:
        raise ValueError("youtubeUrl must be a valid YouTube URL")

    return normalized


class LessonBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    content: str = Field(..., min_length=10)
    level: str = Field(..., pattern="^(beginner|intermediate|advanced)$")
    youtubeUrl: str | None = Field(default="", max_length=500)

    @field_validator("youtubeUrl")
    @classmethod
    def validate_youtube_url(cls, value: str | None) -> str | None:
        return normalize_youtube_url(value)


class LessonCreate(LessonBase):
    pass


class LessonUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    content: str | None = Field(default=None, min_length=10)
    level: str | None = Field(default=None, pattern="^(beginner|intermediate|advanced)$")
    youtubeUrl: str | None = Field(default=None, max_length=500)

    @field_validator("youtubeUrl")
    @classmethod
    def validate_youtube_url(cls, value: str | None) -> str | None:
        return normalize_youtube_url(value)


class LessonRead(LessonBase):
    id: str
    createdBy: str
    createdAt: datetime


class LessonWithExercises(LessonRead):
    exercises: list["ExercisePublic"] = Field(default_factory=list)


from app.schemas.exercise import ExercisePublic

LessonWithExercises.model_rebuild()
