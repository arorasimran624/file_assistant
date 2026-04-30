from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database import Base, engine
from routes.auth_routes import router as auth_router
from routes.upload_routes import router as upload_router
from routes.document_routes import router as document_router
from routes.chat_routes import router as chat_router
from routes.profile_routes import router as profile_router
load_dotenv()

app = FastAPI(title="SmartDocs AI Backend")

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(upload_router)
app.include_router(document_router)
app.include_router(chat_router)
app.include_router(profile_router)
@app.get("/")
def root():
    return {"status": "Backend running"}
