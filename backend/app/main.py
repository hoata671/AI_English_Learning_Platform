from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.routes.ai import router as ai_router
from app.routes.admin import router as admin_router
from app.routes.auth import router as auth_router
from app.routes.exercises import router as exercises_router
from app.routes.health import router as health_router
from app.routes.lessons import router as lessons_router
from app.routes.notifications import router as notifications_router
from app.routes.progress import router as progress_router
from app.routes.results import router as results_router
from app.routes.search import router as search_router
from app.routes.users import router as users_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix=settings.api_prefix)
app.include_router(auth_router, prefix=settings.api_prefix)
app.include_router(lessons_router, prefix=settings.api_prefix)
app.include_router(exercises_router, prefix=settings.api_prefix)
app.include_router(ai_router, prefix=settings.api_prefix)
app.include_router(users_router, prefix=settings.api_prefix)
app.include_router(progress_router, prefix=settings.api_prefix)
app.include_router(admin_router, prefix=settings.api_prefix)
app.include_router(search_router, prefix=settings.api_prefix)
app.include_router(results_router, prefix=settings.api_prefix)
app.include_router(notifications_router, prefix=settings.api_prefix)


@app.get("/")
async def root():
    return {"message": "STAR ENGLISH API is running"}
