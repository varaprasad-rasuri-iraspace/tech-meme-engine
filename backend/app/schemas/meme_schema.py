from pydantic import BaseModel
from uuid import UUID


class MemeGenerateRequest(BaseModel):
    template_id: UUID
    top_text: str
    bottom_text: str


from datetime import datetime
from typing import Optional

class MemeResponse(BaseModel):
    id: UUID
    image_url: str
    top_text: Optional[str] = None
    bottom_text: Optional[str] = None
    category: Optional[str] = "general"
    likes: int = 0
    views: int = 0
    created_at: datetime

    class Config:
        from_attributes = True
