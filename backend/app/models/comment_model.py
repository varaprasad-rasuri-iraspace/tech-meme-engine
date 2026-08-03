from sqlalchemy import Column, String, Text, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.database import Base


class Comment(Base):
    __tablename__ = "comments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    meme_id = Column(UUID(as_uuid=True), ForeignKey("memes.id"), nullable=False)
    author = Column(String, default="Anonymous")
    text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=func.now())
