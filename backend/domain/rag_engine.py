import json
import time
from typing import Dict, Any

from backend.services.embeddings import HybridEmbeddingManager
from backend.services.vector_stores import HybridVectorStoreManager
from backend.services.llm_providers import get_llm_provider
from backend.services.evaluator import PerformanceEvaluator
from backend.core.db import DatabaseContext


class ScratchRAGEngine:

    def __init__(self):
        self.embedding_manager = HybridEmbeddingManager()
        self.vector_store_manager = HybridVectorStoreManager()
        self.evaluator = PerformanceEvaluator()

    def query(self, user_id: Any, user_keys: Dict[str, str], query_text: str, model_name: str = "llama-3.3-70b-versatile", top_k: int = 4) -> Dict[str, Any]:
        t0 = time.perf_counter()
        query_vector = self.embedding_manager.get_query_embedding(query_text)
        t_embed_ms = (time.perf_counter() - t0) * 1000

        t1 = time.perf_counter()
        vector_store = self.vector_store_manager.get_store("local")
        retrieved_docs = vector_store.search(user_id=user_id, query_embedding=query_vector, top_k=top_k)
        t_retrieval_ms = (time.perf_counter() - t1) * 1000

        if retrieved_docs:
            context_blocks = []
            citations = []
            for i, doc in enumerate(retrieved_docs):
                context_blocks.append(f"--- Context Source [{i+1}] ({doc['metadata'].get('filename', 'doc')}) ---\n{doc['text']}")
                citations.append({
                    "citation_id": i + 1,
                    "filename": doc['metadata'].get('filename', 'Unknown Document'),
                    "score": round(doc['score'], 4),
                    "text_snippet": doc['text'][:200]
                })
            context_str = "\n\n".join(context_blocks)
        else:
            context_str = "No external document context found in the user knowledge base."
            citations = []

        system_prompt = (
            "You are Nexus, an advanced RAG Knowledge Assistant. "
            "Use the provided context sources to answer the user query clearly and accurately. "
            "If the retrieved context does not contain enough information, state clearly that the knowledge base has limited info, "
            "then answer using general intelligence. Do not invent false facts."
        )

        full_prompt = (
            f"RETRIEVED KNOWLEDGE BASE CONTEXT:\n{context_str}\n\n"
            f"USER QUERY: {query_text}\n\n"
            f"ANSWER:"
        )

        t2 = time.perf_counter()
        llm = get_llm_provider(model_name=model_name, user_keys=user_keys)
        response_text = llm.generate_response(prompt=full_prompt, system_prompt=system_prompt)
        t_gen_ms = (time.perf_counter() - t2) * 1000

        metrics = self.evaluator.evaluate_pipeline(
            query=query_text,
            retrieved_docs=retrieved_docs,
            response_text=response_text,
            t_embed_ms=t_embed_ms,
            t_retrieval_ms=t_retrieval_ms,
            t_gen_ms=t_gen_ms,
            model_used=model_name
        )

        uid = str(user_id)
        citations_json = json.dumps(citations)
        with DatabaseContext() as db:
            db.execute("""
                INSERT INTO evaluation_logs (
                    user_id, query, retrieved_count, top_similarity_score,
                    embedding_latency_ms, retrieval_latency_ms, generation_latency_ms,
                    total_latency_ms, grounding_score, model_used, citations
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                uid, metrics["query"], metrics["retrieved_count"], metrics["top_similarity_score"],
                metrics["embedding_latency_ms"], metrics["retrieval_latency_ms"], metrics["generation_latency_ms"],
                metrics["total_latency_ms"], metrics["grounding_score"], metrics["model_used"], citations_json
            ))

        return {
            "answer": response_text,
            "citations": citations,
            "metrics": metrics
        }