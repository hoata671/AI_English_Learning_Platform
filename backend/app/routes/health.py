from fastapi import APIRouter

from app.database.mongodb import get_database, ping_database


router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check():
    return {"status": "ok", "message": "Hello from STAR ENGLISH backend"}


@router.get("/health/db")
async def database_health_check():
    get_database()
    return await ping_database()
