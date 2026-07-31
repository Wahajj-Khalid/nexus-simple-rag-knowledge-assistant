from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional

from backend.core.db import DatabaseContext
from backend.core.security import hash_password, verify_password, create_access_token, verify_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


class AuthPayload(BaseModel):
    username: str
    password: str


class ChangeUsernamePayload(BaseModel):
    user_id: int
    new_username: str


class ChangePasswordPayload(BaseModel):
    user_id: int
    old_password: str
    new_password: str


@router.post("/signup")
def signup(payload: AuthPayload):
    username = payload.username.strip()
    if not username or not payload.password:
        raise HTTPException(status_code=400, detail="Username and password are required.")

    with DatabaseContext() as db:
        user = db.fetchone("SELECT id FROM users WHERE username = ?", (username,))
        if user:
            raise HTTPException(status_code=400, detail="Username already exists.")

        pwd_hash = hash_password(payload.password)
        db.execute("INSERT INTO users (username, password_hash) VALUES (?, ?)", (username, pwd_hash))
        
        user_id = db.cursor.lastrowid
        if db.is_pg:
            db.execute("SELECT id FROM users WHERE username = ?", (username,))
            user_id = db.cursor.fetchone()["id"]

    token = create_access_token(user_id=user_id, username=username)

    return {
        "status": "success",
        "token": token,
        "user_id": user_id,
        "username": username
    }


@router.post("/login")
def login(payload: AuthPayload):
    username = payload.username.strip()
    with DatabaseContext() as db:
        user = db.fetchone("SELECT * FROM users WHERE username = ?", (username,))

    if not user or not verify_password(user["password_hash"], payload.password):
        raise HTTPException(status_code=401, detail="Invalid username or password.")

    token = create_access_token(user_id=user["id"], username=user["username"])

    return {
        "status": "success",
        "token": token,
        "user_id": user["id"],
        "username": user["username"]
    }


@router.get("/me")
def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization header.")

    token = authorization.split(" ")[1]
    payload = verify_access_token(token)

    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired access token.")

    return {
        "status": "success",
        "user_id": payload["user_id"],
        "username": payload["username"]
    }


@router.post("/change-username")
def change_username(payload: ChangeUsernamePayload):
    with DatabaseContext() as db:
        db.execute("UPDATE users SET username = ? WHERE id = ?", (payload.new_username.strip(), payload.user_id))
    return {"status": "success", "new_username": payload.new_username.strip()}


@router.post("/change-password")
def change_password(payload: ChangePasswordPayload):
    with DatabaseContext() as db:
        user = db.fetchone("SELECT password_hash FROM users WHERE id = ?", (payload.user_id,))
        if not user or not verify_password(user["password_hash"], payload.old_password):
            raise HTTPException(status_code=400, detail="Incorrect current password.")

        new_hash = hash_password(payload.new_password)
        db.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, payload.user_id))
    return {"status": "success"}