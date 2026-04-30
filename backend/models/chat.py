from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
from models.chat_document import chat_document_association

class Chat(Base):
    __tablename__ = "chats"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), default="New Chat")
    created_at = Column(DateTime, server_default=func.now())
    
    # Many-to-many relationship with documents
    documents = relationship(
        "Document",
        secondary=chat_document_association,
        backref="chats"
    )