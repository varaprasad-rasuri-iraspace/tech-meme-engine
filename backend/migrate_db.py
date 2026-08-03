"""
Run this once on Neon to add the category column to memes table.
Usage: python migrate_db.py
"""
import sys, os
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from app.database import engine
from sqlalchemy import text

def run():
    with engine.connect() as conn:
        for sql, label in [
            ("ALTER TABLE memes ADD COLUMN IF NOT EXISTS category VARCHAR DEFAULT 'general'", "category column"),
            ("ALTER TABLE memes ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0", "likes column"),
            ("ALTER TABLE memes ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0", "views column"),
            ("ALTER TABLE memes ALTER COLUMN template_id DROP NOT NULL", "template_id nullable"),
            ("""CREATE TABLE IF NOT EXISTS comments (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                meme_id UUID NOT NULL REFERENCES memes(id),
                author VARCHAR(50) DEFAULT 'Anonymous',
                text TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )""", "comments table"),
        ]:
            try:
                conn.execute(text(sql))
                conn.commit()
                print(f"✓ {label}")
            except Exception as e:
                print(f"✗ {label}: {e}")
                conn.rollback()

if __name__ == "__main__":
    run()
