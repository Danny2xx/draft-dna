# DraftDNA

> **Write with evidence. Keep your writing style.**

DraftDNA is an AI-powered writing workspace that learns your writing style, analyses your brief, uses your approved sources, and helps you create structured, properly referenced drafts that still sound like you.

## What it is

- Personal writing style analysis from your own samples
- Evidence-assisted drafting with source-only citations
- Citation confidence scores (High / Medium / Low / Unsupported)
- Outline generation aligned to briefs and rubrics
- Section-by-section drafting with citation notes
- Quality and authenticity reports
- Export to DOCX and PDF

## What it is NOT

DraftDNA is not a Turnitin bypass, AI detector remover, or fake reference generator. It requires user notes and ideas in academic mode, only cites uploaded and approved sources, and flags every unsupported claim.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | FastAPI, Python 3.11 |
| Database | PostgreSQL + SQLAlchemy + Alembic |
| Vector DB | ChromaDB (local) |
| AI | OpenAI GPT-4o + mock mode |
| Document parsing | PyMuPDF, python-docx |
| Export | python-docx, ReportLab |

---

## Project Structure

```
draftdna/
  apps/
    web/          — Next.js frontend
    api/          — FastAPI backend
  docker-compose.yml
  README.md
```

---

## Quick Start

### Option 1: Docker (recommended)

```bash
cd draftdna

# Copy and configure environment
cp apps/api/.env.example apps/api/.env

# Start everything
docker-compose up -d
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs

---

### Option 2: Manual setup

#### Backend

```bash
cd apps/api

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
# Edit .env with your database URL and settings

# Create the database
createdb draftdna  # or use psql/pgAdmin

# Run migrations (or let FastAPI create tables on startup)
alembic upgrade head

# Start the API
uvicorn app.main:app --reload --port 8000
```

#### Frontend

```bash
cd apps/web

# Install dependencies
npm install

# Set up environment
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000

# Start the dev server
npm run dev
```

---

## Environment Variables

### Backend (`apps/api/.env`)

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/draftdna
OPENAI_API_KEY=sk-your-key-here
JWT_SECRET=your-super-secret-jwt-key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=10080
STORAGE_PROVIDER=local
LOCAL_STORAGE_PATH=./storage
VECTOR_PROVIDER=chroma
CHROMA_PATH=./chroma_db
CORS_ORIGINS=http://localhost:3000
MOCK_AI=true
```

### Frontend (`apps/web/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Mock AI Mode

By default, `MOCK_AI=true` in the backend. This means:

- All AI calls return realistic placeholder responses
- No OpenAI API key is needed
- You can test the full workflow without costs

To enable real AI (GPT-4o):

```env
MOCK_AI=false
OPENAI_API_KEY=sk-your-real-key-here
```

---

## Core Workflow

1. Register / log in
2. Go to **Writing Style** → upload 3+ writing samples → generate style profile
3. Go to **Projects** → create a new project
4. Open the project → upload brief and rubric
5. Go to **Sources** → upload your academic/professional sources
6. Go to **Outline** → generate and apply a document structure
7. Go to **Editor** → generate each section with citations from your sources
8. Go to **Citations** → check citation quality and generate reference list
9. Go to **Quality Report** → run quality check
10. Go to **Export** → download DOCX or PDF

---

## API Routes

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

POST   /api/projects
GET    /api/projects
GET    /api/projects/{id}
PATCH  /api/projects/{id}
DELETE /api/projects/{id}

GET    /api/projects/{id}/sections
POST   /api/projects/{id}/sections
PATCH  /api/projects/{id}/sections/{section_id}

POST   /api/projects/{id}/upload-brief
POST   /api/projects/{id}/upload-rubric
POST   /api/projects/{id}/upload-sources
POST   /api/style/upload-samples

POST   /api/style/generate-profile
GET    /api/style/profile
PATCH  /api/style/profile

POST   /api/projects/{id}/generate-outline
POST   /api/projects/{id}/generate-section
POST   /api/projects/{id}/improve-section
POST   /api/projects/{id}/run-style-match

POST   /api/projects/{id}/find-citations
POST   /api/projects/{id}/check-citations
POST   /api/projects/{id}/generate-references

POST   /api/projects/{id}/run-quality-check
POST   /api/projects/{id}/run-authenticity-report
GET    /api/projects/{id}/reports

POST   /api/projects/{id}/export-docx
POST   /api/projects/{id}/export-pdf
```

Full interactive docs: http://localhost:8000/docs

---

## Responsible AI

DraftDNA is built with responsible AI principles:

- **No fake references** — only uploaded, approved, and verified sources are cited
- **User ideas first** — academic mode requires topic, argument, and notes before drafting
- **Source transparency** — every citation shows a confidence score (High / Medium / Low / Unsupported)
- **No bypass claims** — the system makes no claims about passing AI detectors or Turnitin
- **Private documents** — user uploads are only accessible to that user
- **Version history** — changes are tracked to support academic integrity

---

## Database Migrations

```bash
cd apps/api

# Create a new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback one step
alembic downgrade -1
```

For development, FastAPI creates tables automatically on startup (via `Base.metadata.create_all`).

---

## Adding OpenAI

1. Set `OPENAI_API_KEY` in `apps/api/.env`
2. Set `MOCK_AI=false`
3. Restart the backend

The system uses GPT-4o for all AI tasks and ChromaDB for vector search.

---

## Features Built

- [x] User authentication (JWT)
- [x] Writing sample upload + text extraction
- [x] Writing Style Profile generation
- [x] Project creation (multi-step form)
- [x] Brief and rubric upload
- [x] Source upload + chunking + vector indexing
- [x] Outline generation
- [x] Section-by-section drafting
- [x] Citation-aware generation (no fake refs)
- [x] Improve section (simplify, expand, critical, style match)
- [x] Find citation for a claim
- [x] Citation quality check
- [x] Reference list generation (Harvard, APA 7th, IEEE)
- [x] Quality report
- [x] Authenticity report
- [x] DOCX export
- [x] PDF export
- [x] AI use disclosure option
- [x] Full frontend dashboard
- [x] 20 pages including editor, reports, sources, style

---

## License

MIT
