from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pathlib import Path
from threading import Thread
from models.document import Document
from database import SessionLocal
from models.user import User
from services.document_service import (
    load_documents_from_folder,
    chunk_documents,
    embed_chunks
)
from services.pinecone_service import upsert_vectors

router = APIRouter(prefix="/documents", tags=["Documents"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def process_documents_bg(user_id: int):
    db = SessionLocal()
    user = None
    try:
        user = db.query(User).get(user_id)
        if not user:
            return

        print("🚀 BG PROCESS STARTED:", user.email)
        user.processing_status = "processing"
        db.commit()

        folder = Path(f"uploads_documents/user_{user.id}")
        docs = load_documents_from_folder(folder)

        if not docs:
            user.processing_status = "idle"
            db.commit()
            return

        chunks = chunk_documents(docs)
        vectors = embed_chunks(chunks, user.id)

        # Upsert embeddings without clearing - embeddings accumulate over time
        upsert_vectors(user.pinecone_index, vectors)

        user.processing_status = "ready"
        db.commit()

        print(f"✅ Processing complete: {len(vectors)} chunks")

    except Exception as e:
        print("❌ Processing failed:", e)
        if user:
            user.processing_status = "error"
            db.commit()
    finally:
        db.close()


@router.post("/process")
def process_documents(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    folder = Path(f"uploads_documents/user_{user.id}")
    if not folder.exists():
        raise HTTPException(status_code=400, detail="No documents uploaded")

    Thread(
        target=process_documents_bg,
        args=(user.id,),
        daemon=True
    ).start()

    return {"status": "processing"}


@router.get("/status")
def document_status(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {"status": user.processing_status}


@router.get("/list")
def list_documents(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    folder = Path(f"uploads_documents/user_{user.id}")

    if not folder.exists():
        return []

    return [
        {"name": f.name, "size": f.stat().st_size}
        for f in folder.iterdir()
        if f.is_file()
    ]

@router.delete("/delete")
def delete_document(email: str, filename: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # First, find the document record in the database using the exact filename
    doc = db.query(Document).filter(
        Document.user_id == user.id,
        Document.filename == filename
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found in database")

    # Use the stored filepath (this is 100% reliable, no encoding issues)
    file_path = Path(doc.filepath)

    # Delete the file from disk if it still exists
    try:
        if file_path.exists():
            file_path.unlink()
    except Exception as e:
        print(f"Warning: Could not delete file from disk: {e}")
        # Continue anyway — we'll still remove it from DB

    # Delete the database entry
    db.delete(doc)
    db.commit()

    return {"message": "Document deleted successfully"}