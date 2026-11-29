import os
from pathlib import Path
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv
from pwdlib import PasswordHash
from jwt.exceptions import InvalidTokenError

import secrets
import hashlib


BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env")




password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password
    )



JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

if not JWT_SECRET_KEY:
    raise RuntimeError(
        "JWT_SECRET_KEY is missing from backend/.env"
    )

JWT_ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = 60




def create_access_token(
    user_id: int,
    token_version: int
) -> str:
    now = datetime.now(timezone.utc)

    expiration = now + timedelta(
        minutes=TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "ver": token_version,
        "iat": now,
        "exp": expiration
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )



def verify_access_token(
    token: str
) -> tuple[int, int] | None:
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
            options={
                "require": ["sub", "ver", "iat", "exp"]
            }
        )

        user_id = payload.get("sub")
        token_version = payload.get("ver")

        if not isinstance(user_id, str) or not user_id.isdecimal():
            return None

        if type(token_version) is not int or token_version < 0:
            return None

        return int(user_id), token_version

    except (InvalidTokenError, ValueError, TypeError):
        return None


RESET_TOKEN_EXPIRE_MINUTES = 15


def generate_password_reset_token() -> str:
    return secrets.token_urlsafe(32)


def hash_reset_token(token: str) -> str:
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()