import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .database import engine
from .models import Base

from .routes import (
    auth_routes,
    test_routes,
    task_routes,
    document_routes,
    search_routes,
    analytics_routes,
    demo_routes
)


# Create FastAPI application.
app = FastAPI(
    title="TaskWise AI",
    description="Backend API for AI-powered task and knowledge management system",
    version="1.0.0"
)


# Allow local frontend connections.
allowed_origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
]


# Allow the deployed frontend.
frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))


# CORS configuration.
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Create database tables if they do not exist.
Base.metadata.create_all(bind=engine)


# Register application routes.
app.include_router(auth_routes.router)
app.include_router(test_routes.router)
app.include_router(task_routes.router)
app.include_router(document_routes.router)
app.include_router(search_routes.router)
app.include_router(analytics_routes.router)
app.include_router(demo_routes.router)


# Backend health check.
@app.get("/")
def home():
    return {
        "message": "TaskWise backend is running"
    }


# Database connection check.
@app.get("/test-db")
def test_database():
    try:
        with engine.connect():
            return {
                "message": "Database connected successfully"
            }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )