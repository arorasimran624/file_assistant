from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from langchain_core.messages import HumanMessage, AIMessage
from models.document import Document
from database import SessionLocal
from models.user import User
from models.chat import Chat
from models.chat_message import ChatMessage
from services.chat_service import ask_question  # Make sure this is your improved version!

router = APIRouter(prefix="/chat", tags=["Chat"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# @router.post("/create")
# def create_chat(email: str, title: str = "New Chat", db: Session = Depends(get_db)):
#     user = db.query(User).filter(User.email == email).first()
#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     chat = Chat(
#         user_id=user.id,
#         title=title
#     )
#     db.add(chat)
#     db.commit()
#     db.refresh(chat)

#     return {"chat_id": chat.id}

# routes/chat_routes.py
@router.post("/create")
def create_chat(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    chat = Chat(
        user_id=user.id,
        title="New Chat"  # Always start with this
    )
    db.add(chat)
    db.commit()
    db.refresh(chat)

    return {"chat_id": chat.id, "title": chat.title}

# @router.post("/ask")
# def chat_ask(
#     email: str,
#     chat_id: int,
#     question: str,
#     db: Session = Depends(get_db)
# ):
#     user = db.query(User).filter(User.email == email).first()
#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == user.id).first()
#     if not chat:
#         raise HTTPException(status_code=404, detail="Chat not found")

#     # Fetch chat history
#     history_records = (
#         db.query(ChatMessage)
#         .filter(ChatMessage.chat_id == chat_id)
#         .order_by(ChatMessage.created_at)
#         .all()
#     )
#     chat_history = []
#     for msg in history_records:
#         if msg.role == "user":
#             chat_history.append(HumanMessage(content=msg.content))
#         elif msg.role == "assistant":
#             chat_history.append(AIMessage(content=msg.content))

#     # Special handling for meta-questions about uploaded documents
#     lower_question = question.lower()
#     if any(word in lower_question for word in ["list", "uploaded", "documents", "files", "what documents", "which files"]):
#         docs = db.query(Document).filter(Document.user_id == user.id).all()
#         if not docs:
#             answer = "No documents have been uploaded yet."
#         else:
#             doc_list = []
#             for doc in docs:
#                 size_kb = doc.size / 1024 if hasattr(doc, 'size') else "unknown"  # Add size if you have it
#                 doc_list.append(f"- **{doc.filename}** (uploaded at {doc.uploaded_at.strftime('%Y-%m-%d')})")
#             answer = (
#                 "You have uploaded the following documents:\n\n"
#                 + "\n".join(doc_list)
#                 + "\n\nAll answers are generated only from content in these files."
#             )
#     else:
#         # Normal RAG flow
#         try:
#             answer = ask_question(
#                 question=question,
#                 pinecone_index=user.pinecone_index,
#                 chat_history=chat_history
#             )
#         except Exception as e:
#             raise HTTPException(status_code=500, detail=f"LLM error: {str(e)}")

#     # Store user message
#     user_message = ChatMessage(chat_id=chat_id, role="user", content=question)
#     db.add(user_message)

#     # Store assistant response
#     assistant_message = ChatMessage(chat_id=chat_id, role="assistant", content=answer)
#     db.add(assistant_message)
#     db.commit()

#     return {"answer": answer}
@router.post("/ask")
def chat_ask(
    email: str,
    chat_id: int,
    question: str,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == user.id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    # Fetch chat history (for RAG context)
    history_records = (
        db.query(ChatMessage)
        .filter(ChatMessage.chat_id == chat_id)
        .order_by(ChatMessage.created_at)
        .all()
    )
    chat_history = []
    for msg in history_records:
        if msg.role == "user":
            chat_history.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            chat_history.append(AIMessage(content=msg.content))

    # Special handling for meta-questions (list documents, etc.)
    lower_question = question.lower()
    if any(word in lower_question for word in ["list", "uploaded", "documents", "files", "what documents", "which files"]):
        docs = db.query(Document).filter(Document.user_id == user.id).all()
        if not docs:
            answer = "No documents have been uploaded yet."
        else:
            doc_list = []
            for doc in docs:
                size_kb = doc.size / 1024 if hasattr(doc, 'size') else "unknown"
                doc_list.append(f"- **{doc.filename}** (uploaded at {doc.uploaded_at.strftime('%Y-%m-%d')})")
            answer = (
                "You have uploaded the following documents:\n\n"
                + "\n".join(doc_list)
                + "\n\nAll answers are generated only from content in these files."
            )
    else:
        # Normal RAG flow
        try:
            answer = ask_question(
                question=question,
                pinecone_index=user.pinecone_index,
                chat_history=chat_history
            )
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"LLM error: {str(e)}")

    # === IMPORTANT: Store user message FIRST ===
    user_message = ChatMessage(chat_id=chat_id, role="user", content=question)
    db.add(user_message)

    # === Auto-set title if this is the FIRST message ===
    # Count how many messages are in this chat NOW (after adding user message)
    message_count = db.query(ChatMessage).filter(ChatMessage.chat_id == chat_id).count()
    
    if message_count == 1:  # This was the very first message
        # Shorten question to 60 chars max + "..."
        short_title = question[:60] + "..." if len(question) > 60 else question
        chat.title = short_title
        db.add(chat)  # Mark chat for update

    # === Store assistant response ===
    assistant_message = ChatMessage(chat_id=chat_id, role="assistant", content=answer)
    db.add(assistant_message)

    # Commit everything at once (user msg + possible title update + assistant msg)
    db.commit()

    return {"answer": answer , "updated_title": chat.title}

@router.get("/history")
def get_chat_history(chat_id: int, db: Session = Depends(get_db)):
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.chat_id == chat_id)
        .order_by(ChatMessage.created_at)
        .all()
    )

    return [
        {"role": m.role, "content": m.content}
        for m in messages
    ]


@router.get("/list")
def list_chats(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    chats = (
        db.query(Chat)
        .filter(Chat.user_id == user.id)
        .order_by(Chat.created_at.desc())
        .all()
    )

    return [{"id": c.id, "title": c.title} for c in chats]

@router.delete("/{chat_id}")
def delete_chat(
    chat_id: int,
    email: str,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    chat = db.query(Chat).filter(
        Chat.id == chat_id,
        Chat.user_id == user.id
    ).first()

    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found or not yours")

    # Delete all messages first
    db.query(ChatMessage).filter(ChatMessage.chat_id == chat_id).delete()

    # Delete the chat
    db.delete(chat)
    db.commit()

    return {"message": "Chat deleted successfully"}