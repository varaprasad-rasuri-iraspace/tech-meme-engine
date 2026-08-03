# 🚀 Tech Meme Engine

A powerful, full-stack meme generator built with **FastAPI** and **Next.js**, featuring a premium **Cyber-Code** aesthetic.

---

## 🏗️ Architecture Overview

The Tech Meme Engine is a high-performance web application designed for developers. It uses a **FastAPI** backend for image processing and a **Next.js** frontend for a real-time, interactive user experience.

- **Backend**: FastAPI (Python) with SQLAlchemy (SQLite for local reliability).
- **Frontend**: Next.js 15+ with **Tailwind CSS** and **Framer Motion**.
- **Image Hosting**: Integrated with **Cloudinary** for lightning-fast image delivery.
- **Design System**: A custom "Cyber-Code" theme using neon-glow accents and monospace fonts.

---

## 🛠️ Step-by-Step Setup

### Phase 1: Configuration
1.  **Environment**: Update your [backend/.env](file:///c:/code/gitlab/tech-meme-engine/backend/.env) file with your Cloudinary credentials:
    ```env
    DATABASE_URL=sqlite:///./tech_meme_engine.db
    CLOUDINARY_CLOUD_NAME=your_cloud_name_here
    CLOUDINARY_API_KEY=your_api_key_here
    CLOUDINARY_API_SECRET=your_api_secret_here

    ```
2.  **Templates**: The project comes with pre-generated templates (`drake.jpg` and `distracted.jpg`) in the [backend/templates/](file:///c:/code/gitlab/tech-meme-engine/backend/templates/) folder.

### Phase 2: System Initialization
Run this command in your terminal to create your local database and seed the templates:
```bash
cd backend
python -m app.init_db
```
*(When it prints `>>> Tables created successfully`, the engine is ready!)*

---

## 🚀 Launching the Engine

To start the full platform, run these commands in **two separate terminals**:

### 1. Start the Backend
```bash
cd backend
uvicorn app.main:app --reload
```
*The API will be live at `http://127.0.0.1:8000`.*

### 2. Start the Frontend
```bash
cd frontend
npm run dev
```
*Access the UI at `http://localhost:3000`.*

---

## ✅ Key Features
- **Live Preview**: Instantly see your meme text update as you type.
- **Responsive Grid**: Browse a sleek, terminal-themed gallery of templates.
- **Micro-Animations**: Experience smooth, high-end transitions and hovers.
- **Social Sharing**: Copy links or share directly to X (Twitter).
- **High Performance**: Optimized for fast image generation and low latency.

---

## 📁 Project Structure
```text
tech-meme-engine/
├── backend/            # FastAPI Source Code
│   ├── app/            # Main Logic (Routes, Models, Services)
│   ├── templates/      # Base Meme Images
│   └── .env            # Configuration
├── frontend/           # Next.js Source Code
│   ├── app/            # Pages and Global Styles
│   └── components/     # UI Components (MemeEditor, TemplateList)
└── README.md           # This Guide
```

**The Tech Meme Engine is now 100% complete and ready to run!**

---

## 📚 Documentation

For AI coding assistant context and detailed project documentation, see:
- [📋 RAG Document](./docs/RAG.md)
