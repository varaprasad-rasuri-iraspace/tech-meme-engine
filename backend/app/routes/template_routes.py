from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List
import time
import re

from app.database import SessionLocal
from app.models.template_model import Template
from app.schemas.template_schema import TemplateResponse

router = APIRouter(prefix="/api/templates")


def sanitize_category(category: Optional[str]) -> Optional[str]:
    """Sanitize category input to prevent injection attacks."""
    if not category:
        return None
    # Allow only alphanumeric, spaces, hyphens, and underscores
    # Also limit length to prevent DoS
    sanitized = re.sub(r'[^a-zA-Z0-9\s\-_]', '', category)
    return sanitized[:50] if sanitized else None


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    """Get all unique categories from templates."""
    try:
        categories = db.query(Template.category).distinct().all()
        return {"categories": [c[0] for c in categories]}
    except Exception as e:
        print(f"ERROR in get_categories: {str(e)}")
        import traceback
        traceback.print_exc()
        raise


@router.get("/")
def get_templates(
    category: Optional[str] = Query(None),
    limit: int = Query(12, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Get templates with pagination and optional category filtering.
    
    Args:
        category: Filter by category (optional, e.g., 'tech', 'ai')
        limit: Number of templates per page (1-100, default 12)
        offset: Number of templates to skip (default 0)
    
    Returns:
        List of templates for the given page and optional category filter.
    """
    try:
        query = db.query(Template)
        
        # Sanitize and filter by category if provided
        sanitized_category = sanitize_category(category)
        if sanitized_category and sanitized_category.lower() != "all":
            query = query.filter(Template.category.ilike(f"%{sanitized_category}%"))
        
        # Get total count for pagination
        total = query.count()
        
        # Apply pagination
        template_objects = query.offset(offset).limit(limit).all()
        
        # Convert ORM objects to Pydantic models for JSON serialization
        templates = [TemplateResponse.from_orm(t) for t in template_objects]
        
        return {
            "templates": templates,
            "total": total,
            "limit": limit,
            "offset": offset,
            "has_more": (offset + limit) < total
        }
    except Exception as e:
        print(f"ERROR in get_templates: {str(e)}")
        import traceback
        traceback.print_exc()
        raise
