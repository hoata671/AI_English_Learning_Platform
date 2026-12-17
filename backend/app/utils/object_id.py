from bson import ObjectId
from bson.errors import InvalidId


def to_object_id(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError) as exc:
        raise ValueError("Invalid ObjectId") from exc


def object_id_to_str(value: ObjectId) -> str:
    return str(value)

