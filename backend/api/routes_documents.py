import os
import uuid
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends

from backend.core.config import settings
from backend.core.db import DatabaseContext
from backend.core.security import get_current_user_id
from backend.services.document_processor import parse_document, recursive_character_chunker
from backend.services.embeddings import HybridEmbeddingManager
from backend.services.vector_stores import HybridVectorStoreManager

router = APIRouter(prefix="/documents", tags=["Documents"])
embedding_manager = HybridEmbeddingManager()
vector_store_manager = HybridVectorStoreManager()


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    authenticated_user_id: int = Depends(get_current_user_id)
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file has 0 bytes.")

    try:
        text = parse_document(file.filename, content)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process file: {str(e)}")

    doc_id = str(uuid.uuid4())
    safe_filename = f"{doc_id}_{file.filename}"
    file_path = os.path.join(settings.UPLOADS_DIR, safe_filename)

    with open(file_path, "wb") as f:
        f.write(content)

    chunks = recursive_character_chunker(text)
    embeddings = embedding_manager.get_embeddings(chunks)

    metadata = [{"filename": file.filename, "chunk_index": i} for i in range(len(chunks))]
    vector_store = vector_store_manager.get_store("local")
    vector_store.add_documents(
        user_id=authenticated_user_id,
        doc_id=doc_id,
        chunks=chunks,
        embeddings=embeddings,
        metadata=metadata
    )

    uid = str(authenticated_user_id)
    with DatabaseContext() as db:
        db.execute("""
            INSERT INTO documents (user_id, doc_id, filename, file_path, file_size, file_type, chunk_count)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (uid, doc_id, file.filename, file_path, len(content), file.filename.split('.')[-1], len(chunks)))

    return {
        "status": "success",
        "doc_id": doc_id,
        "filename": file.filename,
        "chunk_count": len(chunks)
    }


@router.get("/list/{user_id}")
def list_documents(user_id: int, authenticated_user_id: int = Depends(get_current_user_id)):
    uid = str(authenticated_user_id)
    with DatabaseContext() as db:
        rows = db.fetchall("SELECT * FROM documents WHERE user_id = ? ORDER BY uploaded_at DESC", (uid,))

    return [{
        "doc_id": r["doc_id"],
        "filename": r["filename"],
        "file_size": r["file_size"],
        "file_type": r["file_type"],
        "chunk_count": r["chunk_count"],
        "uploaded_at": str(r["uploaded_at"])
    } for r in rows]


@router.get("/chunks/{user_id}/{doc_id}")
def get_document_chunks(user_id: int, doc_id: str, authenticated_user_id: int = Depends(get_current_user_id)):
    vector_store = vector_store_manager.get_store("local")
    records = vector_store.local_store._in_memory_records
    uid = str(authenticated_user_id)

    doc_chunks = [
        {
            "chunk_index": r["metadata"].get("chunk_index", 0),
            "text": r["text"],
            "length": len(r["text"])
        }
        for r in records if str(r["user_id"]) == uid and r["doc_id"] == doc_id
    ]
    doc_chunks.sort(key=lambda x: x["chunk_index"])

    return {"doc_id": doc_id, "chunks": doc_chunks}


@router.delete("/delete/{user_id}/{doc_id}")
def delete_document(user_id: int, doc_id: str, authenticated_user_id: int = Depends(get_current_user_id)):
    uid = str(authenticated_user_id)
    with DatabaseContext() as db:
        row = db.fetchone("SELECT file_path FROM documents WHERE user_id = ? AND doc_id = ?", (uid, doc_id))
        if not row:
            raise HTTPException(status_code=404, detail="Document not found.")

        file_path = row["file_path"]
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception:
                pass

        vector_store = vector_store_manager.get_store("local")
        vector_store.delete_document(user_id=authenticated_user_id, doc_id=doc_id)

        db.execute("DELETE FROM documents WHERE user_id = ? AND doc_id = ?", (uid, doc_id))

    return {"status": "success", "deleted_doc_id": doc_id}


@router.delete("/clear-all/{user_id}")
def clear_all_documents(user_id: int, authenticated_user_id: int = Depends(get_current_user_id)):
    uid = str(authenticated_user_id)
    with DatabaseContext() as db:
        rows = db.fetchall("SELECT file_path FROM documents WHERE user_id = ?", (uid,))
        for r in rows:
            if os.path.exists(r["file_path"]):
                try:
                    os.remove(r["file_path"])
                except Exception:
                    pass

        vector_store = vector_store_manager.get_store("local")
        vector_store.clear_user_store(authenticated_user_id)

        db.execute("DELETE FROM documents WHERE user_id = ?", (uid,))

    return {"status": "success"}