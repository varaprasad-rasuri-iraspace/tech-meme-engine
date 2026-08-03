from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from uuid import UUID

from app.services.ai_service import suggest_captions

router = APIRouter(prefix="/api/ai", tags=["ai"])

class AISuggestRequest(BaseModel):
    template_name: str
    category: Optional[str] = "general"

class CaptionPair(BaseModel):
    top: str
    bottom: str

@router.post("/suggest", response_model=List[CaptionPair])
def get_ai_suggestions(request: AISuggestRequest):
    """
    Get 3 AI-suggested caption pairs for a specific meme template.
    """
    try:
        suggestions = suggest_captions(request.template_name, request.category)
        return suggestions
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI suggestion failed")
