from pydantic import BaseModel, ConfigDict
from uuid import UUID


class TemplateResponse(BaseModel):
    id: UUID
    name: str
    category: str
    image_url: str

    model_config = ConfigDict(from_attributes=True)
