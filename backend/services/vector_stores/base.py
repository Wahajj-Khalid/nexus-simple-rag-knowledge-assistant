from abc import ABC, abstractmethod
from typing import Dict, List, Any


class VectorStoreProvider(ABC):

    @abstractmethod
    def add_documents(self, user_id: Any, doc_id: str, chunks: List[str], embeddings: List[List[float]], metadata: List[Dict[str, Any]]):
        pass

    @abstractmethod
    def search(self, user_id: Any, query_embedding: List[float], top_k: int = 5) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def delete_document(self, user_id: Any, doc_id: str):
        pass

    @abstractmethod
    def clear_user_store(self, user_id: Any):
        pass