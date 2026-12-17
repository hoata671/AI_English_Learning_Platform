from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.database.mongodb import get_database
from app.schemas.user import UserPublic
from app.services.auth_service import serialize_user
from app.utils.object_id import to_object_id
from app.utils.security import decode_access_token


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


async def get_db():
    return get_database()


async def get_current_user(token: str = Depends(oauth2_scheme), db=Depends(get_db)) -> UserPublic:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")
        if not user_id:
            raise credentials_error
        object_id = to_object_id(user_id)
    except ValueError:
        raise credentials_error

    user = await db["users"].find_one({"_id": object_id})
    if not user:
        raise credentials_error

    return serialize_user(user)


async def require_admin(current_user: UserPublic = Depends(get_current_user)) -> UserPublic:
    role = getattr(current_user.role, "value", current_user.role)
    if role not in {"admin", "instructor"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin or instructor role required",
        )

    return current_user
