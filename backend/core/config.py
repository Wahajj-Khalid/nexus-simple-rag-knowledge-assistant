import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "Nexus"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = "nexus_rag_super_secret_key_change_in_production_2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    # Data Directories
    DATA_DIR: str = os.path.join(os.getcwd(), "data")
    UPLOADS_DIR: str = os.path.join(DATA_DIR, "uploads")
    CHROMA_DIR: str = os.path.join(DATA_DIR, "chroma")
    DB_PATH: str = os.path.join(DATA_DIR, "nexus.db")

    # Cloud / Local Database URL
    DATABASE_URL: str = ""

    # Vector DB Config
    VECTOR_DB_PRIMARY: str = "local"
    QDRANT_URL: str = ""
    QDRANT_API_KEY: str = ""

    # Embedding Config
    DEFAULT_EMBEDDING_PROVIDER: str = "fastembed"
    FAST_EMBEDDING_MODEL: str = "BAAI/bge-small-en-v1.5"

    # API Keys
    GROQ_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    OPENROUTER_API_KEY: str = ""
    HUGGINGFACE_API_KEY: str = ""

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()

os.makedirs(settings.DATA_DIR, exist_ok=True)
os.makedirs(settings.UPLOADS_DIR, exist_ok=True)
os.makedirs(settings.CHROMA_DIR, exist_ok=True)