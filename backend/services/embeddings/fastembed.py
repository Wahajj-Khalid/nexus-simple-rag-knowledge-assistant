import os
import re
from typing import List
import numpy as np

from backend.core.config import settings
from backend.services.embeddings.base import EmbeddingProvider


class LightweightSemanticEmbedder:
    """Feature-Hashed Word and Character N-Gram Semantic Vectorizer (< 20MB RAM)."""

    def __init__(self, dim: int = 384):
        self.dim = dim

    def _get_ngrams(self, text: str) -> List[str]:
        text_lower = text.lower()
        words = re.findall(r'\w+', text_lower)
        ngrams = list(words)
        for word in words:
            if len(word) >= 3:
                for i in range(len(word) - 2):
                    ngrams.append(word[i:i+3])
        return ngrams

    def embed_text(self, text: str) -> List[float]:
        ngrams = self._get_ngrams(text)
        vec = np.zeros(self.dim, dtype=np.float32)
        if not ngrams:
            return vec.tolist()

        for ng in ngrams:
            idx = abs(hash(ng)) % self.dim
            vec[idx] += 1.0

        norm = np.linalg.norm(vec)
        if norm > 0:
            vec /= norm
        return vec.tolist()


class FastEmbedProvider(EmbeddingProvider):

    def __init__(self):
        self._model = None
        self._fallback_embedder = LightweightSemanticEmbedder(dim=384)

    def _get_model(self):
        # On memory-constrained hosts (e.g. Render < 512MB RAM), skip loading heavy ONNX binaries
        if os.getenv("RENDER") or os.getenv("LOW_MEMORY_MODE", "true").lower() == "true":
            return None

        if self._model is None:
            try:
                from fastembed import TextEmbedding
                self._model = TextEmbedding(model_name=settings.FAST_EMBEDDING_MODEL)
            except Exception:
                self._model = None
        return self._model

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        model = self._get_model()
        if model is not None:
            try:
                embeddings_generator = model.embed(texts)
                return [e.tolist() for e in embeddings_generator]
            except Exception:
                pass

        return [self._fallback_embedder.embed_text(t) for t in texts]

    def embed_query(self, query: str) -> List[float]:
        return self.embed_texts([query])[0]