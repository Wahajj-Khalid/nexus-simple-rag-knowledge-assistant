# Nexus

Nexus is an intelligent Retrieval-Augmented Generation (RAG) assistant designed for real-time document grounding, vector indexing, and context-aware query synthesis. Built entirely from scratch without external chain framework abstractions like LangChain, Nexus features a modular monorepo architecture with a FastAPI backend and a React single-page frontend powered by TypeScript and Tailwind CSS.

The system features dynamic document ingestion with automatic parsing for PDFs, DOCX, TXT, and Markdown files. It incorporates hybrid local and cloud vector storage (Local Chroma and Qdrant Cloud), ephemeral session-only API key management, a high-precision feature-hashed semantic vectorizer (<20 MB RAM footprint), an interactive 3D vector geometry canvas, and an evaluation dashboard tracking pipeline latency breakdowns and context grounding metrics.

---

## Live Deployment

The application is deployed and can be accessed directly at:
[Nexus](https://nexus-simple-rag-knowledge-assistant.onrender.com)

---

## Repository Structure

```text
project-root/
├── .env.example          # Template environment variable configuration
├── .gitignore            # Specifies untracked files and directories
├── Dockerfile            # Multi-stage container build definition
├── README.md             # Project documentation and setup guide
├── docker-compose.yml   # Container orchestration specification
├── backend/              # FastAPI Python backend application
│   ├── main.py
│   ├── requirements.txt
│   ├── api/              # HTTP REST routes and endpoints
│   ├── core/             # Database, settings, and JWT security
│   ├── domain/           # RAG orchestrator pipeline
│   └── services/         # Modular document, embedding, vector, and LLM services
│       ├── embeddings/   # FastEmbed ONNX, HuggingFace, and OpenAI providers
│       ├── llm_providers/# Groq, Puter AI, Gemini, OpenRouter, and OpenAI providers
│       └── vector_stores/# Local Chroma and Qdrant Cloud providers
└── frontend/             # React, TypeScript, and Tailwind CSS web application
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vite.config.ts
    ├── public/           # Favicons and public assets
    └── src/              # React pages, components, modals, and API client
```

---

## Technical Features

* **Scratch RAG Pipeline**: Built completely without LangChain, providing deterministic control over text parsing, recursive sentence chunking, vector cosine distance scoring, system prompt generation, and evaluation telemetry.
* **Dynamic Knowledge Base Management**: Ingest PDF, DOCX, TXT, and Markdown documents at runtime. Deleting a document instantly purges its raw file and vector embeddings from both local and cloud vector stores.
* **Dual Database and Vector Store Engine**: Supports Cloud PostgreSQL (Neon, Render, Supabase) with local SQLite fallback for persistent user accounts, alongside simultaneous Local Chroma and Qdrant Cloud vector indexing.
* **Free LLM and Embedding Providers**: Integrated with Puter AI (free GPT-4o Mini and Claude 3.5 Sonnet), OpenRouter Free Auto-Router, Groq, Google Gemini 2.0 Flash, FastEmbed ONNX, and HuggingFace MiniLM.
* **Ephemeral Security Policy**: Custom user API keys are held strictly in active runtime memory state, automatically clearing upon browser refresh or user sign-out to prevent database persistence.
* **Interactive 3D Vector Geometry Canvas**: Visualizes 3D directional vector arrows for query and retrieved source vectors with orbitable camera controls, vector-matched color indicators, and angular distance metrics.
* **Performance Telemetry and Analytics**: Real-time per-query telemetry tracking embedding latency, retrieval speed, LLM generation time, top similarity percentages, and context grounding scores.

---

## Local Setup and Installation

### Prerequisites

* Docker and Docker Compose (Recommended)
* Python 3.11+
* Node.js 20+

### 1. Clone the Repository

```bash
git clone https://github.com/Wahajj-Khalid/nexus-simple-rag-knowledge-assistant
cd nexus-simple-rag-knowledge-assistant
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

### 3. Local Native Installation (Optional)

Install frontend dependencies and build assets:

```bash
cd frontend
npm install
npm run build
cd ..
```

Install backend dependencies in a Python virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
```

---

## Running the Application Locally

### Option A: Running via Docker Compose (Recommended)

```bash
docker-compose up --build
```

Access the application at `http://localhost:8000`.

### Option B: Running via Native Command

Start the FastAPI application:

```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

---

## Known Limitations and Technical Considerations

* **Scanned PDF Processing**: Image-only or scanned PDFs without text layers require OCR pre-processing for optimal chunk extraction.
* **Cloud Instance Memory Optimization**: Running under Render 512 MB RAM limits uses the lightweight feature-hashed semantic embedder (<20 MB RAM footprint) or HuggingFace cloud embeddings to prevent memory crashes.
* **Ephemeral API Key Scope**: User-supplied API keys are kept in active memory and must be re-entered if the browser session is hard refreshed.
