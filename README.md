# Enterprise Document Intelligence Platform

> Upload PDFs, Word docs, Notion pages. Get GPT-powered Q&A over your entire organization's knowledge base with access controls and audit logs.

---

## Table of Contents
- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the App](#running-the-app)
- [API Reference](#api-reference)
- [Frontend Components](#frontend-components)
- [How It Works](#how-it-works)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Overview

Enterprise Document Intelligence Platform is a full-stack RAG (Retrieval-Augmented Generation) application. It allows teams to upload documents, automatically chunk and embed them into a vector database (Pinecone), and query them using natural language powered by OpenAI GPT-4. Every upload and query is logged to PostgreSQL for audit trail and compliance.

**Key Features:**
- Drag and drop upload for PDF, DOCX, TXT, MD files
- Semantic search using Pinecone vector database
- GPT-4 powered answers grounded in your documents only
- Full audit log of all uploads and queries
- Role-based access ready architecture
- Dark UI matching the #012 project card design

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite |
| Styling | CSS Variables, IBM Plex Sans, Space Mono |
| HTTP Client | Axios |
| Backend | FastAPI (Python 3.11+) |
| AI / LLM | OpenAI GPT-4 Turbo |
| Embeddings | OpenAI text-embedding-3-small |
| Vector DB | Pinecone |
| Database | PostgreSQL (audit logs) |
| PDF Parsing | PyMuPDF (fitz) |
| DOCX Parsing | python-docx |

---

## Folder Structure

```
enterprise-doc-intelligence/
│
├── public/
│   └── index.html
│
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── styles/
│   │   └── globals.css
│   └── components/
│       ├── Card.jsx
│       ├── UploadZone.jsx
│       ├── ChatBox.jsx
│       └── AuditLog.jsx
│
├── backend/
│   ├── app.py
│   ├── ingest.py
│   ├── query.py
│   └── requirements.txt
│
├── .env.example
├── package.json
└── README.md
```

---

## Prerequisites

- Node.js v18 or higher — https://nodejs.org
- Python 3.11 or higher — https://python.org
- PostgreSQL running locally or remote connection string
- Pinecone account — https://pinecone.io (free tier works)
- OpenAI account with API key — https://platform.openai.com

---

## Installation

**Step 1 — Clone the repo**

```bash
git clone https://github.com/your-username/enterprise-doc-intelligence.git
cd enterprise-doc-intelligence
```

**Step 2 — Install frontend dependencies**

```bash
npm install
```

**Step 3 — Install backend dependencies**

```bash
cd backend
pip install -r requirements.txt
cd ..
```

---

## Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

Fill in your `.env`:

```env
OPENAI_API_KEY=sk-your-openai-key-here
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENV=us-east-1-aws
PINECONE_INDEX=doc-intelligence
DATABASE_URL=postgresql://user:password@localhost:5432/docdb
VITE_API_BASE_URL=http://localhost:8000
```

**Pinecone setup:**
1. Go to https://app.pinecone.io
2. Create index named `doc-intelligence`
3. Set dimensions to 1536
4. Set metric to cosine

**PostgreSQL setup:**

```bash
psql -U postgres
CREATE DATABASE docdb;
\q
```

The audit_logs table is created automatically on first backend startup.

---

## Running the App

**Terminal 1 — Start backend:**

```bash
cd backend
uvicorn app:app --reload --port 8000
```

**Terminal 2 — Start frontend:**

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

---

## API Reference

### GET /health
Check if backend is running.
```json
{ "status": "ok" }
```

---

### POST /ingest
Upload documents. Accepts multipart/form-data with field `files` (PDF, DOCX, TXT, MD).
```json
{ "status": "success", "count": 42 }
```
`count` = total chunks upserted to Pinecone.

---

### POST /query
Ask a question over your documents.

Request:
```json
{ "question": "What is the refund policy?", "user": "admin" }
```

Response:
```json
{
  "answer": "According to the uploaded policy document...",
  "sources": ["chunk text 1", "chunk text 2"]
}
```

---

### GET /audit-logs
Get all upload and query history. Optional query param: `?limit=50`
```json
[
  { "id": 1, "action": "UPLOAD", "file": "Q3_Report.pdf", "user": "admin", "time": "2025-03-01 10:22" },
  { "id": 2, "action": "QUERY", "query": "What is revenue?", "user": "admin", "time": "2025-03-01 10:25" }
]
```

---

## Frontend Components

### Card.jsx
Project card in #012 style with demand bar, stars, and tags.

| Prop | Type | Default | Description |
|---|---|---|---|
| id | string | #012 | Card number label |
| stars | number | 5 | Star rating 1–5 |
| title | string | — | Card title |
| description | string | — | Body text |
| tags | string[] | [] | Tech stack tags |
| demand | number | 97 | Demand % 0–100 |
| onClick | function | — | Click handler |

---

### UploadZone.jsx
Drag-and-drop uploader. Accepts `.pdf .docx .txt .md`. POSTs to `/ingest`.

| Prop | Type | Description |
|---|---|---|
| onUploadSuccess | function | Callback with response data |

---

### ChatBox.jsx
Chat interface for Q&A. Enter key sends message. POSTs to `/query`. No props needed.

---

### AuditLog.jsx
Fetches and renders audit log from `/audit-logs`. Falls back to mock data if backend offline. No props needed.

---

## How It Works

```
User uploads file
      ↓
UploadZone → POST /ingest
      ↓
ingest.py:
  1. Extract text — PyMuPDF for PDF, python-docx for DOCX
  2. Chunk into ~500 character segments
  3. Embed each chunk via OpenAI text-embedding-3-small
  4. Upsert vectors + metadata into Pinecone
      ↓
User asks question
      ↓
ChatBox → POST /query
      ↓
query.py:
  1. Embed the question
  2. Query Pinecone for top 5 similar chunks
  3. Build context from retrieved chunks
  4. Send context + question to GPT-4 Turbo
  5. Return grounded answer
      ↓
Answer shown in chat
All actions logged to PostgreSQL audit_logs table
```

---

## Deployment

### Frontend — Vercel

```bash
npm run build
vercel --prod
```

Set in Vercel dashboard:
```
VITE_API_BASE_URL=https://your-backend-url.com
```

### Backend — Railway or Render

Start command:
```bash
uvicorn app:app --host 0.0.0.0 --port $PORT
```

Add all `.env` variables in the platform dashboard.

### PostgreSQL — Supabase (free)

1. Create project at https://supabase.com
2. Copy connection string from Settings → Database
3. Set as `DATABASE_URL` in backend environment

---

## Troubleshooting

**Backend won't start**
- Check Python version: `python --version` (needs 3.11+)
- Run `pip install -r requirements.txt` again
- Check `.env` file exists

**Pinecone upsert failing**
- Verify index dimension is 1536
- Check `PINECONE_API_KEY` and `PINECONE_INDEX` values
- Region must match `PINECONE_ENV`

**Database errors on startup**
- Confirm PostgreSQL is running: `pg_isready`
- Check `DATABASE_URL` format: `postgresql://user:pass@host:port/dbname`
- App still runs without DB — audit logs just won't persist

**Frontend blank page**
- Run `npm install` again
- Check `VITE_API_BASE_URL` points to correct backend port
- Open browser console for errors

**CORS errors**
- Backend allows all origins by default
- For production update `allow_origins` in `app.py` to your frontend domain

---

## License

MIT — free to use, modify, and distribute.