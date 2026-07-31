from typing import Dict, List, Any
from backend.core.config import settings
from backend.services.vector_stores.base import VectorStoreProvider
from backend.services.vector_stores.chroma import LocalChromaVectorStore
from backend.services.vector_stores.qdrant import QdrantCloudVectorStore


class HybridVectorStoreManager:

    def __init__(self):
        self.local_store = LocalChromaVectorStore()
        self.cloud_store = QdrantCloudVectorStore()

    def add_documents(self, user_id: Any, doc_id: str, chunks: List[str], embeddings: List[List[float]], metadata: List[Dict[str, Any]]):
        self.local_store.add_documents(user_id, doc_id, chunks, embeddings, metadata)
        if settings.QDRANT_URL and settings.QDRANT_API_KEY:
            try:
                self.cloud_store.add_documents(user_id, doc_id, chunks, embeddings, metadata)
            except Exception:
                pass

    def search(self, user_id: Any, query_embedding: List[float], top_k: int = 5) -> List[Dict[str, Any]]:
        local_results = self.local_store.search(user_id, query_embedding, top_k)
        
        cloud_results = []
        if settings.QDRANT_URL and settings.QDRANT_API_KEY:
            try:
                cloud_results = self.cloud_store.search(user_id, query_embedding, top_k)
            except Exception:
                cloud_results = []

        combined = {}
        for r in local_results + cloud_results:
            chunk_text = r["text"]
            if chunk_text not in combined or r["score"] > combined[chunk_text]["score"]:
                combined[chunk_text] = r

        merged = list(combined.values())
        merged.sort(key=lambda x: x["score"], reverse=True)
        return merged[:top_k]

    def delete_document(self, user_id: Any, doc_id: str):
        self.local_store.delete_document(user_id, doc_id)
        if settings.QDRANT_URL and settings.QDRANT_API_KEY:
            try:
                self.cloud_store.delete_document(user_id, doc_id)
            except Exception:
                pass

    def clear_user_store(self, user_id: Any):
        self.local_store.clear_user_store(user_id)
        if settings.QDRANT_URL and settings.QDRANT_API_KEY:
            try:
                self.cloud_store.clear_user_store(user_id)
            except Exception:
                pass

    def get_store(self, preferred: str = "local") -> VectorStoreProvider:
        return self