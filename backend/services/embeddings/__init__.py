from typing import List
from backend.core.config import settings
from backend.services.embeddings.fastembed import FastEmbedProvider
from backend.services.embeddings.openai import OpenAIEmbeddingProvider
from backend.services.embeddings.huggingface import HuggingFaceEmbeddingProvider


class HybridEmbeddingManager:

    def __init__(self, openai_api_key: str = ""):
        self.fastembed = FastEmbedProvider()
        self.huggingface = HuggingFaceEmbeddingProvider()
        self.openai_key = openai_api_key or settings.OPENAI_API_KEY
        if self.openai_key:
            self.openai = OpenAIEmbeddingProvider(self.openai_key)
        else:
            self.openai = None

    def get_embeddings(self, texts: List[str], preferred_provider: str = "fastembed") -> List[List[float]]:
        provider_lower = preferred_provider.lower()
        if "huggingface" in provider_lower or "hf" in provider_lower:
            return self.huggingface.embed_texts(texts)
        elif "openai" in provider_lower and self.openai:
            try:
                return self.openai.embed_texts(texts)
            except Exception:
                return self.fastembed.embed_texts(texts)
        return self.fastembed.embed_texts(texts)

    def get_query_embedding(self, query: str, preferred_provider: str = "fastembed") -> List[float]:
        return self.get_embeddings([query], preferred_provider=preferred_provider)[0]