from fastapi import APIRouter, UploadFile, Depends, HTTPException
from typing import List
from sqlalchemy.orm import Session
from pathlib import Path

from database import SessionLocal
from models.user import User
from models.document import Document

router = APIRouter(prefix="/upload", tags=["Upload"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/")
def upload_files(
    email: str,
    files: List[UploadFile],
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user_dir = Path(f"uploads_documents/user_{user.id}")
    user_dir.mkdir(parents=True, exist_ok=True)

    for file in files:
        file_path = user_dir / file.filename
        with open(file_path, "wb") as f:
            f.write(file.file.read())

        db.add(Document(
            user_id=user.id,
            filename=file.filename,
            filepath=str(file_path)
        ))

    db.commit()
    return {"message": "Files uploaded successfully"}
