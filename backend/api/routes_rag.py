import json
import uuid
from typing import Optional, Dict
from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict

from backend.core.db import DatabaseContext
from backend.domain.rag_engine import ScratchRAGEngine

router = APIRouter(prefix="/rag", tags=["RAG Query Engine"])
rag_engine = ScratchRAGEngine()


class QueryPayload(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    user_id: int
    conv_id: Optional[str] = None
    query: str
    model_name: str = "llama-3.3-70b-versatile"
    embedding_provider: str = "fastembed"
    api_keys: Optional[Dict[str, str]] = None


class RenameConvPayload(BaseModel):
    conv_id: str
    new_title: str


@router.post("/query")
def query_rag(payload: QueryPayload):
    user_keys = payload.api_keys or {}
    uid = str(payload.user_id)

    conv_id = payload.conv_id
    with DatabaseContext() as db:
        if not conv_id:
            conv_id = str(uuid.uuid4())
            title = payload.query[:30] + "..." if len(payload.query) > 30 else payload.query
            db.execute("INSERT INTO conversations (conv_id, user_id, title) VALUES (?, ?, ?)", (conv_id, uid, title))

        db.execute("INSERT INTO messages (conv_id, sender, content) VALUES (?, ?, ?)", (conv_id, "user", payload.query))

    rag_response = rag_engine.query(
        user_id=payload.user_id,
        user_keys=user_keys,
        query_text=payload.query,
        model_name=payload.model_name
    )

    citations_json = json.dumps(rag_response["citations"])
    with DatabaseContext() as db:
        db.execute("INSERT INTO messages (conv_id, sender, content, citations) VALUES (?, ?, ?, ?)", (conv_id, "assistant", rag_response["answer"], citations_json))
        db.execute("UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE conv_id = ?", (conv_id,))

    return {
        "conv_id": conv_id,
        "answer": rag_response["answer"],
        "citations": rag_response["citations"],
        "metrics": rag_response["metrics"]
    }


@router.get("/conversations/{user_id}")
def list_conversations(user_id: int):
    uid = str(user_id)
    with DatabaseContext() as db:
        rows = db.fetchall("SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC", (uid,))

    return [{
        "conv_id": r["conv_id"],
        "title": r["title"],
        "updated_at": str(r["updated_at"])
    } for r in rows]


@router.get("/conversation/{conv_id}")
def get_conversation_messages(conv_id: str):
    with DatabaseContext() as db:
        rows = db.fetchall("SELECT * FROM messages WHERE conv_id = ? ORDER BY created_at ASC", (conv_id,))

    return [{
        "id": r["id"],
        "sender": r["sender"],
        "content": r["content"],
        "citations": json.loads(r["citations"]) if r["citations"] else [],
        "created_at": str(r["created_at"])
    } for r in rows]


@router.post("/conversation/rename")
def rename_conversation(payload: RenameConvPayload):
    with DatabaseContext() as db:
        db.execute("UPDATE conversations SET title = ? WHERE conv_id = ?", (payload.new_title.strip(), payload.conv_id))
    return {"status": "success"}


@router.delete("/conversation/{conv_id}")
def delete_conversation(conv_id: str):
    with DatabaseContext() as db:
        db.execute("DELETE FROM conversations WHERE conv_id = ?", (conv_id,))
    return {"status": "success"}