# DocChat

Chat with your documents. Upload PDF, Word, or Markdown files, then ask questions and get AI answers grounded in your content.

Built with Next.js, Chroma, and OpenAI / Azure OpenAI.

## Quick Start

### Docker (recommended)

```bash
git clone https://github.com/<your-username>/doc-chat.git
cd doc-chat
cp .env.docker.example .env
# Edit .env — set OPENAI_API_KEY or Azure credentials
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) and log in. Default credentials are in [`prisma/seed.ts`](prisma/seed.ts).

**First step:** open **Settings** and choose your LLM provider (OpenAI or Azure OpenAI), enter your API key, and save.

### Local Development

**Prerequisites:** Node.js 20+, a running Chroma server

```bash
# Start Chroma
docker run -d --name chromadb -p 8000:8000 chromadb/chroma

# Setup app
git clone https://github.com/<your-username>/doc-chat.git
cd doc-chat
npm install
cp .env.example .env
# Edit .env with your API keys

npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Open [http://localhost:3002](http://localhost:3002) and log in. Default credentials are in [`prisma/seed.ts`](prisma/seed.ts) (created by `npx prisma db seed`).

**First step:** open **Settings** (`/settings`) and choose your LLM provider (OpenAI or Azure OpenAI), enter your API key, and save.

## What It Does

1. **Upload** — Drop files via the web UI (PDF, DOCX, Markdown)
2. **Index** — Parse, chunk, embed, and store vectors in Chroma
3. **Ask** — Embed your question, retrieve relevant chunks
4. **Answer** — Stream a response from the LLM using retrieved context

That's it — a straightforward RAG pipeline with a clean UI.

## Features

- Drag-and-drop document upload and management
- Streaming chat with conversation history (SQLite)
- Supports OpenAI and Azure OpenAI
- Simple username/password authentication
- Dark mode UI (HeroUI)
- Docker Compose for one-command deployment

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, React 19, HeroUI, Tailwind CSS |
| Vector store | Chroma |
| Embeddings & chat | OpenAI / Azure OpenAI |
| Database | SQLite + Prisma |
| Auth | JWT + bcrypt |

## Configuration

Copy `.env.example` to `.env` and set at minimum:

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | OpenAI API key (or use Azure vars below) |
| `AZURE_OPENAI_API_KEY` | Azure OpenAI key |
| `AZURE_OPENAI_ENDPOINT` | Azure endpoint URL |
| `JWT_SECRET` | Random string, 32+ characters |

Other defaults:

| Variable | Default | Description |
|----------|---------|-------------|
| `CHROMA_URL` | `http://localhost:8000` | Chroma server |
| `EMBEDDING_MODEL` | `text-embedding-3-small` | Embedding model |
| `CHAT_MODEL` | `gpt-4o-mini` | Chat model |
| `CHUNK_SIZE` | `800` | Chunk size (characters) |
| `CHUNK_OVERLAP` | `100` | Overlap between chunks |
| `TOP_K` | `5` | Chunks retrieved per query |
| `COLLECTION_NAME` | `docchat_kb` | Chroma collection |
| `DATABASE_URL` | `file:../data/docchat.db` | SQLite path |

RAG parameters can also be changed at runtime via the Settings page.

## Project Structure

```
doc-chat/
├── app/              # Next.js pages and API routes
├── components/       # UI components
├── hooks/            # React hooks
├── lib/              # Core logic
│   ├── loader/       # PDF, DOCX, Markdown parsers
│   ├── chunker/      # Text chunking
│   ├── embedder/     # OpenAI embeddings
│   ├── vectorstore/  # Chroma operations
│   ├── retriever/    # Similarity search
│   └── llm/          # Chat completion
└── prisma/           # Database schema
```

## API

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/files` | Upload files |
| DELETE | `/api/files/[id]` | Delete file and vectors |
| POST | `/api/chat` | Send message (SSE stream) |
| GET | `/api/health` | Health check |

See source in `app/api/` for the full list.

## Scripts

```bash
npm run dev        # Development server (port 3002)
npm run build      # Production build
npm start          # Production server
npm run db:migrate # Run Prisma migrations
npm run db:seed    # Seed admin user
```

## Contributing

Issues and pull requests are welcome. For large changes, please open an issue first to discuss what you'd like to change.

## License

MIT
