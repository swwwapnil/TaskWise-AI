from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

#Database connection URL and this connects FastAPI with the local MySQL database..
DATABASE_URL = "mysql+pymysql://root:Mysql12345@localhost/ai_task_system"

#SQLALchemy engine manages the actual daatabase connection. 
engine = create_engine(DATABASE_URL)

#Sessionlocal creates a new database session whenever an API  needs it.
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

#Base is used by all database models to create tables.
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()