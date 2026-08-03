from sqlalchemy import Column, String, Text, ForeignKey, Integer, DateTime, Index
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.database import Base


class Meme(Base):
    __tablename__ = "memes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    template_id = Column(UUID(as_uuid=True), ForeignKey("templates.id"), nullable=True)
    top_text = Column(Text)
    bottom_text = Column(Text)
    image_url = Column(String)
    category = Column(String, default="general", index=True)
    likes = Column(Integer, default=0, index=True)
    views = Column(Integer, default=0, index=True)
    created_at = Column(DateTime, default=func.now(), index=True)
    
    # Composite index for trending query optimization
    __table_args__ = (
        Index('idx_trending', 'likes', 'views'),
        Index('idx_category_created', 'category', 'created_at'),
        Index('idx_category_likes', 'category', 'likes'),
    )
