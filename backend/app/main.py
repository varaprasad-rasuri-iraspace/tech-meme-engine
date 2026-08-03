from fastapi import FastAPI

from app.routes import meme_routes, template_routes, discovery_routes, ai_routes, comment_routes
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

app = FastAPI(title="Tech Meme Engine")

# Robust Static Files (Works locally and on Vercel)
base_dir = os.path.dirname(os.path.abspath(__file__))
# The 'templates' folder is in the same directory as 'app' (i.e., 'backend/templates')
templates_path = os.path.join(base_dir, "..", "templates")
app.mount("/templates", StaticFiles(directory=templates_path), name="templates")

# Configure CORS - restrict to known frontend origins
ALLOWED_ORIGINS = [
    "https://tech-meme-engine.vercel.app",
    "https://tech-meme-engine.iraspace.com",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(template_routes.router)
app.include_router(meme_routes.router)
app.include_router(discovery_routes.router)
app.include_router(ai_routes.router)
app.include_router(comment_routes.router)


@app.get("/")
def home():
    return {"message": "Tech Meme Engine API running"}


@app.get("/health")
def health():
    return {"status": "ok"}

