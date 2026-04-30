from sqlalchemy import Column, Integer, String , Text
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)

    email = Column(String(255), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)

    # Stores relative path like: uploads/profile_pictures/xyz.jpg
    profile_picture = Column(Text, nullable=True)  # Base64 image

    # 🔥 NEW: Pinecone index per user (email-based, sanitized)
    pinecone_index = Column(String(255), unique=True, nullable=False)
    processing_status = Column(String(20), default="idle", nullable=False)