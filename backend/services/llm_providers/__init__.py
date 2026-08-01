from typing import Dict
from backend.services.llm_providers.base import LLMProvider
from backend.services.llm_providers.groq import GroqLLMProvider
from backend.services.llm_providers.openai import OpenAILLMProvider
from backend.services.llm_providers.gemini import GeminiLLMProvider
from backend.services.llm_providers.puter import PuterLLMProvider
from backend.services.llm_providers.openrouter import OpenRouterLLMProvider
from backend.core.config import settings


def get_llm_provider(model_name: str, user_keys: Dict[str, str]) -> LLMProvider:
    model_name_lower = model_name.lower()

    if "openrouter" in model_name_lower or "deepseek" in model_name_lower:
        openrouter_key = user_keys.get("openrouter_api_key") or user_keys.get("openrouter") or settings.OPENROUTER_API_KEY
        return OpenRouterLLMProvider(model_name=model_name, api_key=openrouter_key)
    elif "puter" in model_name_lower or "claude" in model_name_lower or ("gpt" in model_name_lower and not user_keys.get("openai_api_key")):
        puter_key = user_keys.get("puter_api_key") or user_keys.get("puter") or ""
        clean_model = model_name.replace("puter/", "")
        return PuterLLMProvider(model_name=clean_model, api_key=puter_key)
    elif "llama" in model_name_lower or "mixtral" in model_name_lower:
        key = user_keys.get("groq_api_key") or user_keys.get("groq") or settings.GROQ_API_KEY
        return GroqLLMProvider(model_name=model_name, api_key=key)
    elif "gpt" in model_name_lower:
        key = user_keys.get("openai_api_key") or user_keys.get("openai") or settings.OPENAI_API_KEY
        if key:
            return OpenAILLMProvider(model_name=model_name, api_key=key)
        puter_key = user_keys.get("puter_api_key") or user_keys.get("puter") or ""
        return PuterLLMProvider(model_name=model_name, api_key=puter_key)
    elif "gemini" in model_name_lower:
        key = user_keys.get("gemini_api_key") or user_keys.get("gemini") or settings.GEMINI_API_KEY
        return GeminiLLMProvider(model_name="gemini-2.0-flash", api_key=key)
    else:
        return GroqLLMProvider(model_name="llama-3.3-70b-versatile", api_key=settings.GROQ_API_KEY)