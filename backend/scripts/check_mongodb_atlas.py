import asyncio
import sys
from pathlib import Path

from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import PyMongoError

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.config.settings import settings


async def main() -> None:
    client = None

    try:
        client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=8000)
        database = client[settings.mongodb_db_name]
        await database.command("ping")
        print(f"MongoDB Atlas ping succeeded: {database.name}")
    except PyMongoError as exc:
        raise SystemExit(f"MongoDB Atlas ping failed: {exc}") from exc
    finally:
        if client is not None:
            client.close()


if __name__ == "__main__":
    asyncio.run(main())
