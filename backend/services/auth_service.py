from sqlalchemy.orm import Session
from models.user import User
from auth import hash_password, verify_password
from services.pinecone_service import create_user_index
import base64


# ---------------- LOGIN ----------------
def authenticate_user(db: Session, email: str, password: str):
    user = db.query(User).filter(User.email == email).first()

    if not user:
        return None

    if not verify_password(password, user.password):
        return None

    return user


# ---------------- SIGNUP ----------------
def create_user(
    db: Session,
    first_name: str,
    last_name: str,
    email: str,
    password: str,
    profile_picture=None
):
    # ❌ Duplicate email check
    if db.query(User).filter(User.email == email).first():
        return None

    email = email.lower().strip()

    # 🔥 CREATE PINECONE INDEX
    pinecone_index = create_user_index(email)

    # 🔐 Hash password
    hashed_password = hash_password(password.strip())

    # 🖼️ Store profile image in DB (Base64)
    image_base64 = None
    if profile_picture:
        content = profile_picture.file.read()
        image_base64 = base64.b64encode(content).decode("utf-8")

    # 👤 Save user
    user = User(
        first_name=first_name.strip(),
        last_name=last_name.strip(),
        email=email,
        password=hashed_password,
        profile_picture=image_base64,
        pinecone_index=pinecone_index
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user
