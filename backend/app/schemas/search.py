from pydantic import BaseModel


class SearchResultItem(BaseModel):
    id: str
    title: str
    description: str
    type: str
    url: str


class SearchResponse(BaseModel):
    lessons: list[SearchResultItem] = []
    users: list[SearchResultItem] = []
    exercises: list[SearchResultItem] = []
    results: list[SearchResultItem] = []

