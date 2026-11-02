from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing. Check your .env file.")

# Create database engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300
)

# Create database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base class for database models
Base = declarative_base()


# Database dependency for FastAPI
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()

if __name__ == "__main__":

    import Backend.App.models

    print("REGISTERED TABLES:", Base.metadata.tables.keys())

    try:
        Base.metadata.create_all(bind=engine)

        print("AXION DATABASE CONNECTED!")
        print("CONVERSATIONS TABLE CREATED!")
        print("MESSAGES TABLE CREATED!")

    except Exception as e:
        print("DATABASE ERROR:", e)