from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
import uuid, os

from app.database import SessionLocal
from app.schemas.meme_schema import MemeGenerateRequest
from app.models.template_model import Template
from app.models.meme_model import Meme
from app.services.meme_service import create_meme
from app.services.image_service import generate_meme_from_bytes
from app.utils.cloudinary_client import upload_image

router = APIRouter(prefix="/api/memes")

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"}
MAX_SIZE_BYTES = 5 * 1024 * 1024  # 5MB


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/generate")
def generate_meme(data: MemeGenerateRequest, db: Session = Depends(get_db)):
    template = db.query(Template).filter(Template.id == data.template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    meme = create_meme(db, template, data.top_text, data.bottom_text)
    return {"meme_id": meme.id, "image_url": meme.image_url}


@router.post("/upload-generate")
async def upload_and_generate(
    file: UploadFile = File(...),
    top_text: str = Form(default=""),
    bottom_text: str = Form(default=""),
    db: Session = Depends(get_db),
):
    # Validate content type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Invalid file type. Use JPG, PNG, GIF or WebP.")

    # Read and validate size
    image_bytes = await file.read()
    if len(image_bytes) > MAX_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File too large. Max 5MB.")

    output_file = f"generated_{uuid.uuid4()}.png"
    try:
        generate_meme_from_bytes(image_bytes, top_text, bottom_text, output_file)
        image_url = upload_image(output_file)

        # Save to DB as a custom meme (no template_id)
        meme = Meme(
            template_id=None,
            top_text=top_text,
            bottom_text=bottom_text,
            image_url=image_url,
            category="custom",
        )
        db.add(meme)
        db.commit()
        db.refresh(meme)

        return {"meme_id": meme.id, "image_url": image_url}
    finally:
        if os.path.exists(output_file):
            os.remove(output_file)
