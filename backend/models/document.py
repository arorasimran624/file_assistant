from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
 
 
from database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    filename = Column(String(255), nullable=False)
    filepath = Column(String(500), nullable=False)

    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # relationship (optional but clean)
    user = relationship("User", backref="documents")
