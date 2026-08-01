import os
import sqlite3
from typing import List, Dict, Any, Optional
from backend.core.config import settings


def is_postgres() -> bool:
    url = settings.DATABASE_URL.lower()
    return url.startswith("postgres://") or url.startswith("postgresql://")


def get_db_connection():
    if is_postgres():
        import psycopg2
        import psycopg2.extras
        db_url = settings.DATABASE_URL
        if db_url.startswith("postgres://"):
            db_url = db_url.replace("postgres://", "postgresql://", 1)
        conn = psycopg2.connect(db_url, cursor_factory=psycopg2.extras.DictCursor)
        return conn
    else:
        conn = sqlite3.connect(settings.DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn


class DatabaseContext:

    def __init__(self):
        self.is_pg = is_postgres()
        self.conn = get_db_connection()
        self.cursor = self.conn.cursor()

    def _prepare_sql(self, sql: str) -> str:
        if self.is_pg:
            return sql.replace("?", "%s")
        return sql

    def execute(self, sql: str, params: tuple = ()) -> Any:
        prepared_sql = self._prepare_sql(sql)
        self.cursor.execute(prepared_sql, params)
        return self.cursor

    def fetchone(self, sql: str, params: tuple = ()) -> Optional[Dict[str, Any]]:
        self.execute(sql, params)
        row = self.cursor.fetchone()
        if not row:
            return None
        return dict(row)

    def fetchall(self, sql: str, params: tuple = ()) -> List[Dict[str, Any]]:
        self.execute(sql, params)
        rows = self.cursor.fetchall()
        if not rows:
            return []
        return [dict(r) for r in rows]

    def commit(self):
        self.conn.commit()

    def close(self):
        try:
            self.cursor.close()
            self.conn.close()
        except Exception:
            pass

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type:
            try:
                self.conn.rollback()
            except Exception:
                pass
        else:
            self.commit()
        self.close()


def init_db():
    with DatabaseContext() as db:
        if db.is_pg:
            db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255) NOT NULL,
                doc_id VARCHAR(255) UNIQUE NOT NULL,
                filename TEXT NOT NULL,
                file_path TEXT NOT NULL,
                file_size BIGINT NOT NULL,
                file_type VARCHAR(50) NOT NULL,
                chunk_count INT DEFAULT 0,
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id SERIAL PRIMARY KEY,
                conv_id VARCHAR(255) UNIQUE NOT NULL,
                user_id VARCHAR(255) NOT NULL,
                title TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id SERIAL PRIMARY KEY,
                conv_id VARCHAR(255) NOT NULL,
                sender VARCHAR(50) NOT NULL,
                content TEXT NOT NULL,
                citations TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS evaluation_logs (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255) NOT NULL,
                query TEXT NOT NULL,
                retrieved_count INT NOT NULL,
                top_similarity_score REAL NOT NULL,
                embedding_latency_ms REAL NOT NULL,
                retrieval_latency_ms REAL NOT NULL,
                generation_latency_ms REAL NOT NULL,
                total_latency_ms REAL NOT NULL,
                grounding_score REAL NOT NULL,
                model_used VARCHAR(100) NOT NULL,
                citations TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("CREATE INDEX IF NOT EXISTS idx_eval_logs_user ON evaluation_logs(user_id, created_at DESC);")
        else:
            db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                doc_id TEXT UNIQUE NOT NULL,
                filename TEXT NOT NULL,
                file_path TEXT NOT NULL,
                file_size INTEGER NOT NULL,
                file_type TEXT NOT NULL,
                chunk_count INTEGER DEFAULT 0,
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conv_id TEXT UNIQUE NOT NULL,
                user_id TEXT NOT NULL,
                title TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conv_id TEXT NOT NULL,
                sender TEXT NOT NULL,
                content TEXT NOT NULL,
                citations TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("""
            CREATE TABLE IF NOT EXISTS evaluation_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                query TEXT NOT NULL,
                retrieved_count INTEGER NOT NULL,
                top_similarity_score REAL NOT NULL,
                embedding_latency_ms REAL NOT NULL,
                retrieval_latency_ms REAL NOT NULL,
                generation_latency_ms REAL NOT NULL,
                total_latency_ms REAL NOT NULL,
                grounding_score REAL NOT NULL,
                model_used TEXT NOT NULL,
                citations TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            db.execute("CREATE INDEX IF NOT EXISTS idx_eval_logs_user ON evaluation_logs(user_id, created_at DESC);")