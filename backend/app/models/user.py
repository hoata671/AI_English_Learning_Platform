from datetime import datetime, timezone
from enum import Enum


class UserRole(str, Enum):
    user = "user"
    admin = "admin"
    instructor = "instructor"


def build_user_document(name: str, email: str, hashed_password: str, role: UserRole = UserRole.user) -> dict:
    return {
        "name": name,
        "email": email.lower(),
        "password": hashed_password,
        "role": role.value if isinstance(role, UserRole) else role,
        "createdAt": datetime.now(timezone.utc),
    }
