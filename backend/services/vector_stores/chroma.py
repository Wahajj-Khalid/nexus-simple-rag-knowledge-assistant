import os
from typing import Dict, List, Any
import numpy as np

from backend.core.config import settings
from backend.services.vector_stores.base import VectorStoreProvider


def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    a = np.array(v1)
    b = np.array(v2)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(np.dot(a, b) / (norm_a * norm_b))


class LocalChromaVectorStore(VectorStoreProvider):

    def __init__(self):
        self.storage_path = settings.CHROMA_DIR
        self._in_memory_records: List[Dict[str, Any]] = []
        self._load_local_store()

    def _load_local_store(self):
        store_file = os.path.join(self.storage_path, "vector_records.json")
        if os.path.exists(store_file):
            import json
            try:
                with open(store_file, "r", encoding="utf-8") as f:
                    self._in_memory_records = json.load(f)
            except Exception:
                self._in_memory_records = []
        else:
            self._in_memory_records = []

    def _save_local_store(self):
        import json
        store_file = os.path.join(self.storage_path, "vector_records.json")
        with open(store_file, "w", encoding="utf-8") as f:
            json.dump(self._in_memory_records, f, ensure_ascii=False)

    def add_documents(self, user_id: Any, doc_id: str, chunks: List[str], embeddings: List[List[float]], metadata: List[Dict[str, Any]]):
        self._load_local_store()
        uid = str(user_id)
        for chunk, emb, meta in zip(chunks, embeddings, metadata):
            record = {
                "id": f"{doc_id}_{len(self._in_memory_records)}",
                "user_id": uid,
                "doc_id": doc_id,
                "text": chunk,
                "embedding": emb,
                "metadata": meta
            }
            self._in_memory_records.append(record)
        self._save_local_store()

    def search(self, user_id: Any, query_embedding: List[float], top_k: int = 5) -> List[Dict[str, Any]]:
        self._load_local_store()
        uid = str(user_id)
        user_records = [r for r in self._in_memory_records if str(r["user_id"]) == uid]
        if not user_records:
            return []

        scored_records = []
        for r in user_records:
            score = cosine_similarity(query_embedding, r["embedding"])
            scored_records.append({
                "chunk_id": r["id"],
                "doc_id": r["doc_id"],
                "text": r["text"],
                "score": score,
                "metadata": r["metadata"]
            })

        scored_records.sort(key=lambda x: x["score"], reverse=True)
        return scored_records[:top_k]

    def delete_document(self, user_id: Any, doc_id: str):
        self._load_local_store()
        uid = str(user_id)
        self._in_memory_records = [
            r for r in self._in_memory_records 
            if not (str(r["user_id"]) == uid and r["doc_id"] == doc_id)
        ]
        self._save_local_store()

    def clear_user_store(self, user_id: Any):
        self._load_local_store()
        uid = str(user_id)
        self._in_memory_records = [r for r in self._in_memory_records if str(r["user_id"]) != uid]
        self._save_local_store()