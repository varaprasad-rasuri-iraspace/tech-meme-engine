from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from uuid import UUID
from typing import List
from pydantic import BaseModel, field_validator
from datetime import datetime

from app.database import SessionLocal
from app.models.comment_model import Comment

router = APIRouter(prefix="/api/comments", tags=["comments"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class CommentCreate(BaseModel):
    meme_id: UUID
    author: str = "Anonymous"
    text: str

    @field_validator("text")
    @classmethod
    def text_not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Comment cannot be empty")
        if len(v) > 500:
            raise ValueError("Comment too long (max 500 chars)")
        return v

    @field_validator("author")
    @classmethod
    def sanitize_author(cls, v: str) -> str:
        v = v.strip()[:50] or "Anonymous"
        return v


class CommentResponse(BaseModel):
    id: UUID
    meme_id: UUID
    author: str
    text: str
    created_at: datetime

    class Config:
        from_attributes = True


@router.get("/{meme_id}", response_model=List[CommentResponse])
def get_comments(meme_id: UUID, db: Session = Depends(get_db)):
    return (
        db.query(Comment)
        .filter(Comment.meme_id == meme_id)
        .order_by(desc(Comment.created_at))
        .limit(50)
        .all()
    )


@router.post("/", response_model=CommentResponse)
def add_comment(data: CommentCreate, db: Session = Depends(get_db)):
    comment = Comment(
        meme_id=data.meme_id,
        author=data.author,
        text=data.text,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment
