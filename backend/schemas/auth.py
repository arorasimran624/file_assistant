from pydantic import BaseModel, EmailStr
from typing import Optional


# ---------------- LOGIN ----------------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: EmailStr
    profile_picture: Optional[str] = None


class LoginResponse(BaseModel):
    message: str
    user: UserResponse
