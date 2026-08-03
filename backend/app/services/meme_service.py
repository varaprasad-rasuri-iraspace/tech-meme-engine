import uuid

from sqlalchemy.orm import Session

from app.models.meme_model import Meme
from app.services.image_service import generate_meme
from app.utils.cloudinary_client import upload_image


def create_meme(db: Session, template, top_text, bottom_text):

    output_file = f"generated_{uuid.uuid4()}.png"

    generate_meme(
        template.image_url,
        top_text,
        bottom_text,
        output_file,
    )

    image_url = upload_image(output_file)

    meme = Meme(
        template_id=template.id,
        top_text=top_text,
        bottom_text=bottom_text,
        image_url=image_url,
        category=getattr(template, 'category', 'general'),
    )

    db.add(meme)
    db.commit()
    db.refresh(meme)

    return meme
