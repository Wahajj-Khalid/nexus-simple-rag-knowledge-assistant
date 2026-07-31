from typing import Dict
from backend.services.llm_providers.base import LLMProvider
from backend.services.llm_providers.groq import GroqLLMProvider
from backend.services.llm_providers.openai import OpenAILLMProvider
from backend.services.llm_providers.gemini import GeminiLLMProvider
from backend.core.config import settings


def get_llm_provider(model_name: str, user_keys: Dict[str, str]) -> LLMProvider:
    model_name_lower = model_name.lower()

    if "llama" in model_name_lower or "mixtral" in model_name_lower:
        key = user_keys.get("groq_api_key") or user_keys.get("groq") or settings.GROQ_API_KEY
        return GroqLLMProvider(model_name=model_name, api_key=key)
    elif "gpt" in model_name_lower:
        key = user_keys.get("openai_api_key") or user_keys.get("openai") or settings.OPENAI_API_KEY
        return OpenAILLMProvider(model_name=model_name, api_key=key)
    elif "gemini" in model_name_lower:
        key = user_keys.get("gemini_api_key") or user_keys.get("gemini") or settings.GEMINI_API_KEY
        return GeminiLLMProvider(model_name=model_name, api_key=key)
    else:
        key = user_keys.get("groq_api_key") or user_keys.get("groq") or settings.GROQ_API_KEY
        return GroqLLMProvider(model_name="llama-3.3-70b-versatile", api_key=key)