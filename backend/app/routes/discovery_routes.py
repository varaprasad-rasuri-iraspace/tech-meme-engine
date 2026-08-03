from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session
from sqlalchemy import desc, func as sql_func
from uuid import UUID
from typing import List, Optional, Annotated
import time
from datetime import datetime, timedelta

from app.database import SessionLocal
from app.models.meme_model import Meme
from app.schemas.meme_schema import MemeResponse

router = APIRouter(prefix="/api/discovery", tags=["discovery"])

# Cache constants
CACHE_TTL = 60
CACHE_CONTROL_HEADER = "public, max-age=60"


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# In-memory cache with TTL
_cache: dict = {}


def get_cached_or_fetch(cache_key: str, fetch_func, ttl=CACHE_TTL):
    """Get from cache if valid, otherwise fetch fresh data"""
    current_time = time.time()
    cache_entry = _cache.get(cache_key, {})
    
    if cache_entry.get("data") and (current_time - cache_entry.get("timestamp", 0)) < ttl:
        return cache_entry["data"]
    
    data = fetch_func()
    _cache[cache_key] = {"data": data, "timestamp": current_time}
    return data


def apply_category(query, category: Optional[str]):
    if category and category != "all":
        query = query.filter(Meme.category == category)
    return query


@router.get("/trending", response_model=List[MemeResponse])
def get_trending_memes(
    category: Annotated[Optional[str], Query()] = None,
    db: Annotated[Session, Depends(get_db)] = ...,
    response: Response = Response()
):
    """Get trending memes optimized with caching and indexed queries"""
    cache_key = f"trending_{category or 'all'}"
    
    def fetch_trending():
        q = apply_category(db.query(Meme), category)
        # Use simpler sort: prioritize likes first, then views
        # This leverages the idx_trending index
        results = q.order_by(desc(Meme.likes), desc(Meme.views)).limit(10).all()
        return results
    
    memes = get_cached_or_fetch(cache_key, fetch_trending, ttl=CACHE_TTL)
    
    # Add cache headers
    response.headers["Cache-Control"] = CACHE_CONTROL_HEADER
    response.headers["ETag"] = f'"{hash(str(memes))}"'
    
    return memes


@router.get("/latest", response_model=List[MemeResponse])
def get_latest_memes(
    category: Annotated[Optional[str], Query()] = None,
    db: Annotated[Session, Depends(get_db)] = ...,
    response: Response = Response()
):
    """Get latest memes optimized with caching and indexed queries"""
    cache_key = f"latest_{category or 'all'}"
    
    def fetch_latest():
        q = apply_category(db.query(Meme), category)
        # Use the idx_category_created index
        results = q.order_by(desc(Meme.created_at)).limit(10).all()
        return results
    
    memes = get_cached_or_fetch(cache_key, fetch_latest, ttl=CACHE_TTL)
    
    # Add cache headers
    response.headers["Cache-Control"] = CACHE_CONTROL_HEADER
    response.headers["ETag"] = f'"{hash(str(memes))}"'
    
    return memes


@router.get("/top", response_model=List[MemeResponse])
def get_top_memes(
    category: Annotated[Optional[str], Query()] = None,
    db: Annotated[Session, Depends(get_db)] = ...,
    response: Response = Response()
):
    """Get top memes optimized with caching and indexed queries"""
    cache_key = f"top_{category or 'all'}"
    
    def fetch_top():
        q = apply_category(db.query(Meme), category)
        # Use the idx_category_likes index
        results = q.order_by(desc(Meme.likes)).limit(10).all()
        return results
    
    memes = get_cached_or_fetch(cache_key, fetch_top, ttl=CACHE_TTL)
    
    # Add cache headers
    response.headers["Cache-Control"] = CACHE_CONTROL_HEADER
    response.headers["ETag"] = f'"{hash(str(memes))}"'
    
    return memes


def clear_discovery_cache():
    """Clear all discovery caches when meme data changes"""
    for key in _cache:
        _cache[key] = {"data": None, "timestamp": 0}


@router.post("/memes/{meme_id}/like", responses={404: {"description": "Meme not found"}})
def like_meme(meme_id: UUID, db: Annotated[Session, Depends(get_db)] = ...):
    meme = db.query(Meme).filter(Meme.id == meme_id).first()
    if not meme:
        raise HTTPException(status_code=404, detail="Meme not found")
    meme.likes += 1
    db.commit()
    clear_discovery_cache()  # Invalidate cache when data changes
    return {"message": "Success", "likes": meme.likes}


@router.post("/memes/{meme_id}/view", responses={404: {"description": "Meme not found"}})
def view_meme(meme_id: UUID, db: Annotated[Session, Depends(get_db)] = ...):
    meme = db.query(Meme).filter(Meme.id == meme_id).first()
    if not meme:
        raise HTTPException(status_code=404, detail="Meme not found")
    meme.views += 1
    db.commit()
    clear_discovery_cache()  # Invalidate cache when data changes
    return {"message": "Success", "views": meme.views}
