from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from models.user import User
import base64

router = APIRouter(prefix="/profile", tags=["Profile"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.put("/update")
def update_profile(
    email: str = Form(...),
    first_name: str = Form(...),
    last_name: str = Form(...),
    profile_picture: UploadFile | None = File(None),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.first_name = first_name
    user.last_name = last_name

    if profile_picture:
        image_bytes = profile_picture.file.read()
        user.profile_picture = base64.b64encode(image_bytes).decode("utf-8")

    db.commit()
    db.refresh(user)

    return {
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email,
        "profile_picture": user.profile_picture
    }
