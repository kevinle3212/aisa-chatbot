# AISA Chatbot

A production-ready RAG (Retrieval-Augmented Generation) chatbot built by the [AI Student Association](https://aisa.uoregon.edu) at the University of Oregon. Ask questions and get answers grounded in a curated knowledge base rather than raw model memory.

## How it works

```
User query
    │
    ▼
Embed query with Gemini text embeddings
    │
    ▼
Similarity search against pgvector database
    │
    ▼
Top-K relevant document chunks injected as context
    │
    ▼
Gemini 2.5 Flash generates a grounded response
    │
    ▼
Streamed back to the user
```

Standard RAG pipeline: retrieval happens before generation, so the model answers from your documents rather than from weights alone. This reduces hallucination and makes the knowledge base easy to update without retraining.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Hosting | Vercel |
| Database | Neon Postgres + pgvector |
| Embeddings | Gemini `gemini-embedding-001` (768 dims) |
| Generation | Gemini 2.5 Flash |
| Streaming | Vercel AI SDK (`ai`, `@ai-sdk/google`) |

## Project structure

```
app/
  page.tsx              # Chat UI (useChat hook, sidebar, message feed)
  layout.tsx            # Root layout and metadata
  globals.css           # Design tokens and base styles
  api/
    chat/route.ts       # POST /api/chat — RAG retrieval + streaming generation
    ingest/route.ts     # POST /api/ingest — chunk, embed, and store documents
lib/
  db.ts                 # Neon postgres client
  embeddings.ts         # Gemini embedding wrapper (REST, 768-dim output)
  rag.ts                # Query embedding + cosine similarity search
schema.sql              # One-time database setup
```

## Getting started

### Prerequisites

- Node.js 20+
- A [Google AI Studio](https://aistudio.google.com) API key
- A [Neon](https://neon.tech) (or Vercel Postgres) database

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Create `.env.local` in the project root:

```
GEMINI_API_KEY=your_google_ai_studio_key
DATABASE_URL=your_neon_postgres_connection_string
```

### 3. Initialize the database

Run `schema.sql` once against your Postgres database. You can use the Neon SQL editor, psql, or any Postgres client:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documents (
  id BIGSERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  embedding VECTOR(768) NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON documents USING hnsw (embedding vector_cosine_ops);
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Ingest documents

POST text to `/api/ingest` to add content to the knowledge base:

```bash
curl -X POST http://localhost:3000/api/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Your document content here...",
    "metadata": { "source": "wikipedia", "topic": "Machine Learning" }
  }'
```

The endpoint chunks long text automatically (default: 800-character chunks with 100-character overlap), embeds each chunk, and stores it with its metadata.

## Deploying to Vercel

```bash
vercel --prod
```

Set `GEMINI_API_KEY` and `DATABASE_URL` as encrypted environment variables in the Vercel dashboard or via the CLI:

```bash
vercel env add GEMINI_API_KEY production
vercel env add DATABASE_URL production
```

Add a `.vercelignore` file to prevent local `.env` files from being uploaded:

```
.env
.env.local
```

## Key design decisions

**Why pgvector instead of a dedicated vector DB?**
Keeping embeddings in Postgres means one less service to operate. For datasets under ~1M chunks, pgvector with an HNSW index is fast enough and the operational simplicity is worth it.

**Why 768 dimensions?**
`gemini-embedding-001` supports Matryoshka-style dimension reduction via `outputDimensionality`. 768 dimensions fit within pgvector's HNSW index limit (2000) while retaining strong retrieval quality.

**Why Gemini 2.5 Flash for generation?**
Fast, cheap, and available on Google AI Studio's free tier — practical for a student club project with real usage.

**Chunking strategy**
800-character chunks with 100-character overlap. Works well for encyclopedia-style prose. For code, PDFs, or structured data you would want a different splitter.
