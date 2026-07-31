import os
import asyncio
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware

from backend.core.config import settings
from backend.core.db import init_db
from backend.api.routes_auth import router as auth_router
from backend.api.routes_documents import router as doc_router
from backend.api.routes_rag import router as rag_router
from backend.api.routes_performance import router as perf_router
from backend.services.embeddings import HybridEmbeddingManager

init_db()

app = FastAPI(title="Nexus")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(doc_router, prefix=settings.API_V1_STR)
app.include_router(rag_router, prefix=settings.API_V1_STR)
app.include_router(perf_router, prefix=settings.API_V1_STR)


@app.on_event("startup")
async def startup_warmup():
    """Asynchronously pre-warm the embedding engine so the 1st document upload is instant."""
    def warmup_task():
        try:
            manager = HybridEmbeddingManager()
            manager.get_query_embedding("Nexus RAG Engine Initializing")
        except Exception:
            pass

    asyncio.create_task(asyncio.to_thread(warmup_task))


dist_dir = os.path.join(os.getcwd(), "frontend", "dist")
if os.path.exists(dist_dir):
    app.mount("/assets", StaticFiles(directory=os.path.join(dist_dir, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_react(full_path: str):
        file_path = os.path.join(dist_dir, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(dist_dir, "index.html"))
else:
    @app.get("/")
    def root():
        return {"message": "Nexus Backend API Server is running."}