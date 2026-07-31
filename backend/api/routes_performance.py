from fastapi import APIRouter
from backend.core.db import DatabaseContext

router = APIRouter(prefix="/performance", tags=["Performance Metrics"])


@router.get("/summary/{user_id}")
def get_performance_summary(user_id: int):
    uid = str(user_id)
    with DatabaseContext() as db:
        row = db.fetchone("""
            SELECT 
                COUNT(*) as total_queries,
                AVG(total_latency_ms) as avg_total_latency,
                AVG(embedding_latency_ms) as avg_embed_latency,
                AVG(retrieval_latency_ms) as avg_retrieval_latency,
                AVG(generation_latency_ms) as avg_gen_latency,
                AVG(top_similarity_score) as avg_similarity_score,
                AVG(grounding_score) as avg_grounding_score
            FROM evaluation_logs
            WHERE user_id = ?
        """, (uid,))

        logs = db.fetchall("""
            SELECT query, top_similarity_score, total_latency_ms, grounding_score, model_used, created_at
            FROM evaluation_logs
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 10
        """, (uid,))

    total_q = row["total_queries"] if row and row.get("total_queries") is not None else 0
    avg_total = round(float(row["avg_total_latency"]), 2) if row and row.get("avg_total_latency") is not None else 0.0
    avg_embed = round(float(row["avg_embed_latency"]), 2) if row and row.get("avg_embed_latency") is not None else 0.0
    avg_retrieval = round(float(row["avg_retrieval_latency"]), 2) if row and row.get("avg_retrieval_latency") is not None else 0.0
    avg_gen = round(float(row["avg_gen_latency"]), 2) if row and row.get("avg_gen_latency") is not None else 0.0
    avg_sim = round(float(row["avg_similarity_score"]), 4) if row and row.get("avg_similarity_score") is not None else 0.0
    avg_ground = round(float(row["avg_grounding_score"]), 4) if row and row.get("avg_grounding_score") is not None else 0.0

    return {
        "summary": {
            "total_queries": total_q,
            "avg_total_latency_ms": avg_total,
            "avg_embed_latency_ms": avg_embed,
            "avg_retrieval_latency_ms": avg_retrieval,
            "avg_gen_latency_ms": avg_gen,
            "avg_similarity_score": avg_sim,
            "avg_grounding_score": avg_ground
        },
        "recent_logs": [{
            "query": l["query"],
            "top_similarity": round(float(l["top_similarity_score"]), 4),
            "total_latency_ms": round(float(l["total_latency_ms"]), 2),
            "grounding_score": round(float(l["grounding_score"]), 4),
            "model_used": l["model_used"],
            "created_at": str(l["created_at"])
        } for l in logs]
    }