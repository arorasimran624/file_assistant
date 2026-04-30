from sqlalchemy import Column, Integer, ForeignKey, Table
from database import Base

# Many-to-many relationship between chats and documents
chat_document_association = Table(
    'chat_documents',
    Base.metadata,
    Column('chat_id', Integer, ForeignKey('chats.id'), primary_key=True),
    Column('document_id', Integer, ForeignKey('documents.id'), primary_key=True)
)
