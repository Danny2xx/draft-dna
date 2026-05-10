from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os

from app.core.config import settings
from app.api import auth, projects, uploads, style, drafting, citations, reports, exports
from app.db.session import Base, engine

Base.metadata.create_all(bind=engine)

os.makedirs(settings.LOCAL_STORAGE_PATH, exist_ok=True)
os.makedirs(f"{settings.LOCAL_STORAGE_PATH}/exports", exist_ok=True)

app = FastAPI(
    title="DraftDNA API",
    description="Personalised writing-style and citation assistant",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(_request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
        headers={"Access-Control-Allow-Origin": "*"},
    )


app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(uploads.router)
app.include_router(style.router)
app.include_router(drafting.router)
app.include_router(citations.router)
app.include_router(reports.router)
app.include_router(exports.router)


@app.get("/")
def root():
    return {"message": "DraftDNA API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok", "mock_ai": settings.MOCK_AI}
