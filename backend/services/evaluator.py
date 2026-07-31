import time
import re
from typing import List, Dict, Any


def calculate_grounding_score(response_text: str, retrieved_chunks: List[str]) -> float:
    if not retrieved_chunks or not response_text.strip():
        return 0.0

    combined_context = " ".join(retrieved_chunks).lower()
    words = re.findall(r'\w+', response_text.lower())
    
    # Filter out common stop words
    stop_words = {"the", "a", "an", "and", "or", "but", "is", "are", "was", "were", "in", "on", "at", "to", "for", "of", "with", "by", "that", "this", "it", "as", "be"}
    content_words = [w for w in words if w not in stop_words and len(w) > 2]

    if not content_words:
        return 1.0

    matches = sum(1 for w in content_words if w in combined_context)
    score = round(matches / len(content_words), 4)
    return min(1.0, score)


class PerformanceEvaluator:

    def __init__(self):
        pass

    def evaluate_pipeline(
        self, 
        query: str, 
        retrieved_docs: List[Dict[str, Any]], 
        response_text: str,
        t_embed_ms: float,
        t_retrieval_ms: float,
        t_gen_ms: float,
        model_used: str
    ) -> Dict[str, Any]:

        top_similarity = retrieved_docs[0]["score"] if retrieved_docs else 0.0
        chunks = [doc["text"] for doc in retrieved_docs]
        grounding = calculate_grounding_score(response_text, chunks)
        total_latency = round(t_embed_ms + t_retrieval_ms + t_gen_ms, 2)

        return {
            "query": query,
            "retrieved_count": len(retrieved_docs),
            "top_similarity_score": round(top_similarity, 4),
            "embedding_latency_ms": round(t_embed_ms, 2),
            "retrieval_latency_ms": round(t_retrieval_ms, 2),
            "generation_latency_ms": round(t_gen_ms, 2),
            "total_latency_ms": total_latency,
            "grounding_score": grounding,
            "model_used": model_used
        }