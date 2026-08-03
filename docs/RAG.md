# 🧠 RAG Document: Tech Meme Engine

---

## 1. Overview

**What the product does**

* A web-based application that generates tech-related memes using AI
* Combines trending tech topics with humor templates to create shareable content
* Provides template-based meme creation with AI-powered caption suggestions

**Core idea**

* Automate meme creation for developers and tech audiences using AI-generated text + templates

**Category**

* AI Content Generation / Meme Generator / Developer Tools

---

## 2. High-Level Architecture

**System Components**

* Frontend: Web UI (Next.js 14, React, TypeScript, Tailwind CSS)
* Backend: API server (FastAPI/Python)
* AI Layer: LLM-based text generation (Google Gemini, Mistral AI)
* Database: PostgreSQL (Neon) with SQLite fallback
* Storage: Cloudinary (image hosting, CDN)
* External APIs: AI model providers

**Data Flow (Step-by-Step)**

1. User browses templates and selects category
2. Frontend fetches templates + categories via API proxy
3. User selects template and enters caption (or gets AI suggestions)
4. Backend:
   * Validates input
   * Merges caption with template (via Cloudinary)
5. Generated meme returned to frontend
6. User can download or share meme

**Architecture Diagram**
```
┌─────────────────────────────────────────────────────────────────┐
│                        User's Browser                           │
│                   (Next.js 14 App Router)                       │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │  React Components: TemplateList, MemeEditor, Header    │   │
│   └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                    API Proxy Routes (/api/*)                     │
│                              │                                   │
└──────────────────────────────┼───────────────────────────────────┘
                               │ HTTP
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     FastAPI Backend (Port 8000)                  │
│   ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│   │   Routes     │  │   Models     │  │   Services    │        │
│   └──────────────┘  └──────────────┘  └──────────────┘        │
│                              │                                   │
│                    SQLAlchemy ORM                               │
│                              │                                   │
│   ┌──────────────────────────┼──────────────────────────┐      │
│   │           PostgreSQL (Neon Cloud)                    │      │
│   └────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Core Features

**AI Meme Generation**
* Uses LLM to generate humorous captions based on template/category
* Google Gemini + Mistral AI with fallback to hardcoded suggestions
* 5 suggestions per request with variety

**Template Selection**
* Predefined meme templates (62+ templates)
* Category-based filtering (tech, ai, political, food, fashion, health)
* Grid view with lazy loading and pagination

**Category Filtering**
* Separate `/api/templates/categories` endpoint
* Categories fetched on mount for instant filtering
* ALL + individual category buttons

**Real-Time Preview**
* Instant rendering of meme with top/bottom text
* Image overlay with gradient effects

**Download & Share**
* Generated meme images via Cloudinary
* URL-based sharing

---

## 4. API Documentation

### Generate Meme

**Route**: `POST /api/memes/generate`

**Request Parameters**:
```json
{
  "template_id": "uuid",
  "top_text": "string",
  "bottom_text": "string",
  "user_id": "string (optional)"
}
```

**Response**:
```json
{
  "success": true,
  "meme_url": "string",
  "template_id": "uuid"
}
```

### Get Templates

**Route**: `GET /api/templates`

**Parameters**: `category` (optional), `limit` (1-100), `offset` (default 0)

**Response**:
```json
{
  "templates": [
    {
      "id": "uuid",
      "name": "Template Name",
      "category": "tech",
      "image_url": "https://..."
    }
  ],
  "total": 62,
  "limit": 12,
  "offset": 0,
  "has_more": true
}
```

### Get Categories

**Route**: `GET /api/templates/categories`

**Response**:
```json
{
  "categories": ["fashion", "food", "ai", "political", "tech", "health"]
}
```

### AI Suggestions

**Route**: `GET /api/ai/suggest`

**Parameters**: `template_id`, `count` (default 5)

**Response**:
```json
{
  "suggestions": ["caption1", "caption2", ...],
  "model_used": "gemini" | "mistral" | "fallback"
}
```

### Discovery

| Endpoint | Description |
|----------|-------------|
| GET `/api/discovery/trending` | By view count |
| GET `/api/discovery/latest` | Most recent |
| GET `/api/discovery/top` | By likes |
| GET `/api/discovery/memes` | All with filters |

---

## 5. Database Schema

### Tables

**templates**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | Auto-generated |
| name | VARCHAR(255) | Template name |
| category | VARCHAR(100) | Filter category |
| image_url | TEXT | Template image URL |
| created_at | TIMESTAMP | Auto |

**memes**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | Auto-generated |
| template_id | UUID (FK) | References templates |
| user_id | VARCHAR(255) | Creator |
| top_text | TEXT | Top caption |
| bottom_text | TEXT | Bottom caption |
| final_image_url | TEXT | Generated meme URL |
| view_count | INTEGER | Default 0 |
| like_count | INTEGER | Default 0 |
| created_at | TIMESTAMP | Auto |

**comments**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | Auto-generated |
| meme_id | UUID (FK) | References memes |
| user_id | VARCHAR(255) | Commenter |
| content | TEXT | Comment text |
| created_at | TIMESTAMP | Auto |

### Indexes
```sql
CREATE INDEX idx_memes_template_id ON memes(template_id);
CREATE INDEX idx_memes_user_id ON memes(user_id);
CREATE INDEX idx_comments_meme_id ON comments(meme_id);
CREATE INDEX idx_templates_category ON templates(category);
```

---

## 6. Directory Structure

```
tech-meme-engine/
├── backend/                    # FastAPI Python backend
│   ├── app/
│   │   ├── routes/            # API endpoints
│   │   │   ├── template_routes.py
│   │   │   ├── meme_routes.py
│   │   │   ├── discovery_routes.py
│   │   │   ├── ai_routes.py
│   │   │   └── comment_routes.py
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── services/          # Business logic
│   │   ├── main.py            # FastAPI entry
│   │   ├── database.py        # DB connection
│   │   └── config.py          # Environment config
│   ├── templates/             # Static images
│   ├── .env                   # Secrets (NOT committed)
│   └── requirements.txt
│
├── frontend/                   # Next.js TypeScript frontend
│   ├── app/                   # App Router pages
│   │   ├── api/               # API proxy routes
│   │   │   ├── templates/
│   │   │   │   ├── route.ts
│   │   │   │   └── categories/route.ts
│   │   │   └── [...path]/route.ts
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── TemplateList.tsx
│   │   ├── MemeEditor.tsx
│   │   ├── AISuggestions.tsx
│   │   └── Header.tsx
│   ├── lib/
│   │   └── apiConfig.ts       # API URL utilities
│   ├── middleware.ts          # Rate limiting
│   └── next.config.ts
│
├── .gitignore
├── .gitlab-ci.yml             # CI/CD pipeline
├── .secrets.baseline           # Secret detection
└── RAG.md                      # This document
```

**Key Files**:
* `frontend/components/TemplateList.tsx` - Template gallery with filtering
* `frontend/middleware.ts` - Rate limiting & security
* `backend/app/routes/template_routes.py` - Template API
* `frontend/lib/apiConfig.ts` - API URL configuration

---

## 7. Key Implementation Patterns

### Frontend API Proxy Pattern
```typescript
// All calls go through Next.js to avoid CORS
export const getApiUrl = (path: string) => {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  if (cleanPath.startsWith("http")) return cleanPath;  // Cloudinary URLs
  return `/${cleanPath}`;  // API proxy routes
};
```

### Category Filtering
```typescript
// Fetch categories separately on mount
useEffect(() => {
  const fetchCategories = async () => {
    const res = await fetch(getApiUrl('api/templates/categories'));
    const data = await res.json();
    setCategories(['ALL', ...data.categories.map(c => c.toUpperCase())]);
  };
  fetchCategories();
}, []);
```

### Input Sanitization
```python
# Backend sanitization for category parameter
def sanitize_category(category: Optional[str]) -> Optional[str]:
    if not category:
        return None
    sanitized = re.sub(r'[^a-zA-Z0-9\s\-_]', '', category)
    return sanitized[:50] if sanitized else None
```

### Rate Limiting
```typescript
// 100 requests/minute per IP in middleware
const RATE_LIMIT_WINDOW = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 100;
```

---

## 8. Target Users

* **Developers** - Create relatable coding memes
* **Content Creators** - Tech influencers on social media
* **Startup Founders** - Marketing via humor
* **Students** - Fun engagement with tech topics

---

## 9. Use Cases

* Social media content generation
* Developer community engagement
* Meme-based marketing
* Educational humor for tech learning

---

## 10. Limitations

**Current Gaps**
* Limited template variety (62 templates)
* No user accounts/persistence (optional user_id)

**Missing Features**
* Multi-language memes
* Advanced editing tools
* Template upload by users

**Technical Constraints**
* AI latency (~1-2 seconds)
* Dependency on external APIs (Gemini, Mistral, Cloudinary)

---

## 11. Future Enhancements

**Product Improvements**
* Custom template uploads
* Meme editor UI with drag-and-drop
* User accounts and saved memes

**AI Capabilities**
* Fine-tuned humor models
* Context-aware memes (GitHub trends, tech news)
* Style customization

**Scalability**
* CDN for image delivery (Cloudinary already used)
* Queue-based generation system
* Redis for caching

---

## 12. Security Features

| Feature | Implementation | Location |
|---------|----------------|----------|
| Rate Limiting | 100 req/min per IP | `frontend/middleware.ts` |
| Input Sanitization | Regex-based | `backend/app/routes/template_routes.py` |
| SQL Injection | SQLAlchemy ORM | All routes |
| CORS | Whitelist origins | `backend/app/main.py` |
| Security Headers | X-Frame-Options, X-Content-Type-Options | Next.js + middleware |
| Timeout | AbortSignal on fetches | API route handlers |
| Secret Detection | GitLab CI | `.secrets.baseline` |

---

## 13. Error Handling

**Backend** (FastAPI with try/catch + traceback)
```python
try:
    # business logic
except Exception as e:
    print(f"ERROR: {str(e)}")
    import traceback
    traceback.print_exc()
    raise
```

**Frontend** (React with error state)
```typescript
try {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  setData(await res.json());
} catch (err) {
  setError(err.message);
}
```

---

## 14. Development Setup

**Backend**
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
npm run dev  # Runs on port 3001
```

**Environment Variables** (`backend/.env`)
```
DATABASE_URL=postgresql://...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
GEMINI_API_KEY=...
MISTRAL_API_KEY=...
```

---

## 15. CI/CD (GitLab)

```yaml
stages:
  - lint
  - build
  - security

frontend-build:
  stage: build
  image: node:20
  script:
    - cd frontend && npm install && npm run build

backend-lint:
  stage: lint
  image: python:3.11
  script:
    - cd backend && pip install -r requirements.txt
    - black --check app/ && flake8 app/

security:secret-detection:
  stage: security
  script:
    - pip install detect-secrets
    - detect-secrets scan --baseline .secrets.baseline
```

---

## 16. Deployment

| Component | Platform | Notes |
|-----------|----------|-------|
| Frontend | Vercel | Auto-deploy from GitLab |
| Backend | Railway/Render | Set env vars from `.env` |
| Database | Neon PostgreSQL | `DATABASE_URL` in env |
| Images | Cloudinary | Already configured |

---

## 17. Competitive Landscape

**Alternatives**: Imgflip, Meme Generator, Canva (basic)

**Differentiation**:
* AI-generated captions (not just templates)
* Tech-specific humor focus
* Developer-centric UX
* Fast loading (~1.6s API response)

---

## 18. Key Value Proposition

**"Instantly generate high-quality, relatable tech memes using AI—no creativity or design skills required."**

---

*Document generated for AI coding assistant context. Last updated: April 2026*