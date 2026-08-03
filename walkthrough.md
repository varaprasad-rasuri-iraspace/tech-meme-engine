# 🚀 Tech Meme Engine - Full System Walkthrough

This document provides a comprehensive overview of the **Tech Meme Engine**, a modern, high-performance web application built with **FastAPI** and **Next.js**.

---

## 🏗️ Architecture Overview

The project is split into two main independent modules that communicate via a REST API:

### 1. Backend (FastAPI)
- **Framework**: Python 3.8+ with FastAPI for high-performance async processing.
- **Database**: SQLAlchemy ORM with PostgreSQL (configured for Supabase/Neon).
- **Image Processing**: Uses the **Pillow** library to overlay heavy-duty meme text on base templates.
- **Cloud Storage**: Integrated with **Cloudinary** for secure, high-speed image delivery via CDN.
- **CORS**: Configured to safely allow communication with the Next.js frontend.

### 2. Frontend (Next.js & Tailwind CSS)
- **Framework**: Next.js 15+ (App Router) for an optimized, SEO-friendly React experience.
- **Styling**: **Tailwind CSS** with a custom "Cyber-Code" design system.
- **Animations**: **Framer Motion** for smooth, state-of-the-art interactive transitions.
- **Features**: 
  - **Template Gallery**: Real-time listing from the DB.
  - **Live Preview Editor**: Instantly visualize your meme text.
  - **Social Sharing**: One-click share to X (Twitter) and Clipboard links.

---

## 🎨 Cyber-Code Design System

The application features a unique **Developer-Centric** aesthetic designed to WOW the user:

- **Theme Colors**: 
  - `cyber-green`: `#00ff9d` (Primary Actions)
  - `cyber-cyan`: `#00d4ff` (Status & Info)
  - `cyber-purple`: `#bc13fe` (Accents)
- **Typography**: 
  - **Outfit**: For clean, modern headers.
  - **JetBrains Mono**: For all technical labels, status logs, and ID identifiers.
- **UI Components**: Terminal-inspired headers, glassmorphism panels, and neon glow effects.

---

## 🛠️ Setup & Running

### Phase 1: Environment
Configure your `backend/.env` with:
- `DATABASE_URL`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

### Phase 2: Execution
1. **Initialize DB**: 
   ```bash
   cd backend
   python -m app.init_db
   ```
2. **Start Backend**: 
   ```bash
   uvicorn app.main:app --reload
   ```
3. **Start Frontend**: 
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## ✅ Deliverables Checklist
- [x] Full FastAPI backend implementation.
- [x] Next.js frontend with Tailwind CSS refactor.
- [x] Cloudinary image upload utility.
- [x] Responsive, Cyber-themed UI components.
- [x] Social sharing and local download functionality.

> [!IMPORTANT]
> **Support & Scaling**: The architecture is fully modular. To add new meme templates, simply add the JPG to `backend/templates/` and update the seeding logic in `init_db.py`.
