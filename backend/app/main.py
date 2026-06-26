from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine
from .models import Base
from .routes import auth_routes , test_routes , task_routes , document_routes , search_routes , analytics_routes


app = FastAPI(
    title="TaskWise AI",
    description="Backend API for AI-powered task and knowledge management system",
    version="1.0.0"
)

#Alloww react frontend to connect with the backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
#Create database tables if they are not already avaialable
Base.metadata.create_all(bind=engine)

#Register applicationn routess.

app.include_router(auth_routes.router)
app.include_router(test_routes.router)
app.include_router(task_routes.router)
app.include_router(document_routes.router)
app.include_router(search_routes.router)
app.include_router(analytics_routes.router)



@app.get("/")
def home():
    return {
        "message": "TaskWise backend is running"
    }


@app.get("/test-db")
def test_database():
    try:
        connection = engine.connect()
        connection.close()

        return {
            "message": "Database connected successfully"
        }

    except Exception as error:
        return {
            "error": str(error)
        }