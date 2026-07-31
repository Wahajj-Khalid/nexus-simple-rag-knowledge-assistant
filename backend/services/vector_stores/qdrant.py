import uuid
from typing import Dict, List, Any
import httpx

from backend.core.config import settings
from backend.services.vector_stores.base import VectorStoreProvider
from backend.services.vector_stores.chroma import LocalChromaVectorStore


class QdrantCloudVectorStore(VectorStoreProvider):

    def __init__(self, url: str = "", api_key: str = ""):
        self.raw_url = (url or settings.QDRANT_URL).rstrip('/')
        self.api_key = api_key or settings.QDRANT_API_KEY
        self.collection_name = "nexus_vectors"
        self.local_fallback = LocalChromaVectorStore()
        self._collection_initialized = False

    def _get_base_url(self) -> str:
        if ":6333" not in self.raw_url and not self.raw_url.endswith(":443"):
            return f"{self.raw_url}:6333"
        return self.raw_url

    def _get_headers(self) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["api-key"] = self.api_key
        return headers

    def _ensure_collection(self, vector_size: int = 384):
        if self._collection_initialized or not self.raw_url:
            return

        base_url = self._get_base_url()
        url = f"{base_url}/collections/{self.collection_name}"

        try:
            with httpx.Client(timeout=10.0, verify=False) as client:
                get_resp = client.get(url, headers=self._get_headers())
                if get_resp.status_code == 200:
                    self._collection_initialized = True
                    return

                payload = {
                    "vectors": {
                        "size": vector_size,
                        "distance": "Cosine"
                    }
                }
                put_resp = client.put(url, json=payload, headers=self._get_headers())
                if put_resp.status_code in [200, 201]:
                    self._collection_initialized = True
        except Exception:
            pass

    def add_documents(self, user_id: Any, doc_id: str, chunks: List[str], embeddings: List[List[float]], metadata: List[Dict[str, Any]]):
        self.local_fallback.add_documents(user_id, doc_id, chunks, embeddings, metadata)

        if not self.raw_url or not embeddings:
            return

        vector_size = len(embeddings[0])
        self._ensure_collection(vector_size=vector_size)

        base_url = self._get_base_url()
        url = f"{base_url}/collections/{self.collection_name}/points"

        points = []
        uid = str(user_id)
        for chunk, emb, meta in zip(chunks, embeddings, metadata):
            point_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, f"{doc_id}_{len(points)}"))
            points.append({
                "id": point_id,
                "vector": emb,
                "payload": {
                    "user_id": uid,
                    "doc_id": doc_id,
                    "text": chunk,
                    "filename": meta.get("filename", "unknown"),
                    "chunk_index": meta.get("chunk_index", 0)
                }
            })

        payload = {"points": points}

        try:
            with httpx.Client(timeout=15.0, verify=False) as client:
                client.put(url, json=payload, headers=self._get_headers())
        except Exception:
            pass

    def search(self, user_id: Any, query_embedding: List[float], top_k: int = 5) -> List[Dict[str, Any]]:
        if not self.raw_url or not query_embedding:
            return self.local_fallback.search(user_id, query_embedding, top_k)

        self._ensure_collection(vector_size=len(query_embedding))

        base_url = self._get_base_url()
        url = f"{base_url}/collections/{self.collection_name}/points/search"

        uid = str(user_id)
        payload = {
            "vector": query_embedding,
            "filter": {
                "must": [
                    {"key": "user_id", "match": {"value": uid}}
                ]
            },
            "limit": top_k,
            "with_payload": True
        }

        try:
            with httpx.Client(timeout=10.0, verify=False) as client:
                resp = client.post(url, json=payload, headers=self._get_headers())
                if resp.status_code == 200:
                    data = resp.json()
                    results = []
                    for item in data.get("result", []):
                        item_payload = item.get("payload", {})
                        results.append({
                            "chunk_id": item.get("id"),
                            "doc_id": item_payload.get("doc_id"),
                            "text": item_payload.get("text"),
                            "score": float(item.get("score", 0.0)),
                            "metadata": {
                                "filename": item_payload.get("filename"),
                                "chunk_index": item_payload.get("chunk_index")
                            }
                        })
                    if results:
                        return results
        except Exception:
            pass

        return self.local_fallback.search(user_id, query_embedding, top_k)

    def delete_document(self, user_id: Any, doc_id: str):
        self.local_fallback.delete_document(user_id, doc_id)

        if not self.raw_url:
            return

        base_url = self._get_base_url()
        url = f"{base_url}/collections/{self.collection_name}/points/delete"

        uid = str(user_id)
        payload = {
            "filter": {
                "must": [
                    {"key": "user_id", "match": {"value": uid}},
                    {"key": "doc_id", "match": {"value": doc_id}}
                ]
            }
        }

        try:
            with httpx.Client(timeout=10.0, verify=False) as client:
                client.post(url, json=payload, headers=self._get_headers())
        except Exception:
            pass

    def clear_user_store(self, user_id: Any):
        self.local_fallback.clear_user_store(user_id)

        if not self.raw_url:
            return

        base_url = self._get_base_url()
        url = f"{base_url}/collections/{self.collection_name}/points/delete"

        uid = str(user_id)
        payload = {
            "filter": {
                "must": [
                    {"key": "user_id", "match": {"value": uid}}
                ]
            }
        }

        try:
            with httpx.Client(timeout=10.0, verify=False) as client:
                client.post(url, json=payload, headers=self._get_headers())
        except Exception:
            pass