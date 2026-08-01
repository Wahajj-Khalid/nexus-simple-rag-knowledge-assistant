from typing import List
import httpx
from backend.services.embeddings.base import EmbeddingProvider
from backend.services.embeddings.fastembed import LightweightSemanticEmbedder


class HuggingFaceEmbeddingProvider(EmbeddingProvider):

    def __init__(self, api_key: str = ""):
        self.api_key = api_key
        self.model = "sentence-transformers/all-MiniLM-L6-v2"
        self.fallback = LightweightSemanticEmbedder(dim=384)

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        url = f"https://api-inference.huggingface.co/pipeline/feature-extraction/{self.model}"
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        payload = {"inputs": texts, "options": {"wait_for_model": True}}

        try:
            with httpx.Client(timeout=20.0) as client:
                resp = client.post(url, json=payload, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    if isinstance(data, list) and len(data) > 0 and isinstance(data[0], list):
                        return data
        except Exception:
            pass

        return [self.fallback.embed_text(t) for t in texts]

    def embed_query(self, query: str) -> List[float]:
        return self.embed_texts([query])[0]