import os
from dotenv import load_dotenv
from pathlib import Path
from pinecone import Pinecone, ServerlessSpec

BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent
load_dotenv(BASE_DIR / ".env")

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
if not PINECONE_API_KEY:
    raise RuntimeError("PINECONE_API_KEY not found")

pc = Pinecone(api_key=PINECONE_API_KEY)


def sanitize_email(email: str) -> str:
    return email.lower().replace("@", "-").replace(".", "-")


def create_user_index(email: str) -> str:
    index_name = f"user-{sanitize_email(email)}"

    existing = [i["name"] for i in pc.list_indexes()]
    if index_name not in existing:
        pc.create_index(
            name=index_name,
            dimension=384,
            metric="cosine",
            spec=ServerlessSpec(cloud="aws", region="us-east-1")
        )

    return index_name


def upsert_vectors(index_name: str, vectors: list):
    index = pc.Index(index_name)
    index.upsert(vectors=vectors)


def query_vectors(index_name: str, query_vector: list, top_k: int = 5, filter_by_sources: list = None):
    index = pc.Index(index_name)
    
    # Build filter if document sources are specified
    filter_dict = None
    if filter_by_sources:
        filter_dict = {
            "source": {"$in": filter_by_sources}
        }
    
    res = index.query(
        vector=query_vector,
        top_k=top_k,
        include_metadata=True,
        filter=filter_dict
    )
    return res.matches


def clear_index(index_name: str):
    index = pc.Index(index_name)
    index.delete(delete_all=True)
