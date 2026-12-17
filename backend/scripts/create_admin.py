import asyncio
import getpass
import os
import sys
from pathlib import Path

from motor.motor_asyncio import AsyncIOMotorClient

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.config.settings import settings
from app.models.user import UserRole, build_user_document
from app.utils.security import hash_password


async def main() -> None:
    name = os.getenv("ADMIN_NAME") or input("Admin name: ").strip()
    email = (os.getenv("ADMIN_EMAIL") or input("Admin email: ").strip()).lower()
    password = os.getenv("ADMIN_PASSWORD") or getpass.getpass("Admin password: ")

    if len(password) < 6:
        raise SystemExit("Admin password must be at least 6 characters.")

    client = None

    try:
        client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=8000)
        database = client[settings.mongodb_db_name]
        await database.command("ping")
        existing_user = await database["users"].find_one({"email": email})

        if existing_user:
            raise SystemExit(f"User already exists: {email}")

        document = build_user_document(
            name=name,
            email=email,
            hashed_password=hash_password(password),
            role=UserRole.admin,
        )
        await database["users"].insert_one(document)
        print(f"Admin user created: {email}")
    finally:
        if client is not None:
            client.close()


if __name__ == "__main__":
    asyncio.run(main())
