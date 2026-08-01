import httpx
from backend.core.config import settings
from backend.services.llm_providers.base import LLMProvider


class OpenRouterLLMProvider(LLMProvider):

    def __init__(self, model_name: str = "openrouter/free", api_key: str = ""):
        self.model_name = "openrouter/free" if "deepseek" in model_name else model_name
        self.api_key = api_key or settings.OPENROUTER_API_KEY

    def generate_response(self, prompt: str, system_prompt: str = "") -> str:
        if not self.api_key:
            return (
                "OpenRouter API Key is required for OpenRouter Free Router. "
                "Please get a free API Key at openrouter.ai/keys and paste it in API Key Settings."
            )

        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key.strip()}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://nexus-rag.app",
            "X-Title": "Nexus RAG Assistant"
        }

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model_name,
            "messages": messages,
            "temperature": 0.2,
            "max_tokens": 1500
        }

        try:
            with httpx.Client(timeout=45.0) as client:
                resp = client.post(url, json=payload, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    return data["choices"][0]["message"]["content"]
                elif resp.status_code == 404:
                    # Retry with meta-llama/llama-3.3-70b-instruct:free
                    payload["model"] = "meta-llama/llama-3.3-70b-instruct:free"
                    retry_resp = client.post(url, json=payload, headers=headers)
                    if retry_resp.status_code == 200:
                        retry_data = retry_resp.json()
                        return retry_data["choices"][0]["message"]["content"]

                return f"OpenRouter Error ({resp.status_code}): {resp.text}"
        except Exception as e:
            return f"Failed to connect to OpenRouter provider: {str(e)}"