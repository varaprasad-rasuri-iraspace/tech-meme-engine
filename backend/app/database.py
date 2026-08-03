from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import DATABASE_URL

# Dual-Database Support (SQLite for local, PostgreSQL for Neon/Production)
if DATABASE_URL.startswith("postgresql"):
    # PostgreSQL (Neon/Production)
    engine = create_engine(
        DATABASE_URL, 
        pool_pre_ping=True,
        pool_size=20,
        max_overflow=40,
    )
elif DATABASE_URL.startswith("sqlite"):
    # SQLite (Local Development) - optimized for performance
    engine = create_engine(
        DATABASE_URL, 
        connect_args={"check_same_thread": False},
        pool_size=10,
        max_overflow=20,
    )
    
    # Enable WAL mode for better concurrent access
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_conn, connection_record):
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.execute("PRAGMA synchronous=NORMAL")
        cursor.execute("PRAGMA cache_size=-64000")  # 64MB cache
        cursor.execute("PRAGMA temp_store=MEMORY")
        cursor.close()
else:
    # Fallback/Error case
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()
