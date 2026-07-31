import httpx
from backend.core.config import settings
from backend.services.llm_providers.base import LLMProvider
from backend.services.llm_providers.default import DefaultFallbackLLMProvider


class OpenAILLMProvider(LLMProvider):

    def __init__(self, model_name: str = "gpt-4o-mini", api_key: str = ""):
        self.model_name = model_name
        self.api_key = api_key or settings.OPENAI_API_KEY
        self.fallback = DefaultFallbackLLMProvider("OpenAI")

    def generate_response(self, prompt: str, system_prompt: str = "") -> str:
        if not self.api_key:
            return self.fallback.generate_response(prompt, system_prompt)

        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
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

        with httpx.Client(timeout=45.0) as client:
            resp = client.post(url, json=payload, headers=headers)
            if resp.status_code != 200:
                return f"OpenAI API Error ({resp.status_code}): {resp.text}"
            data = resp.json()
            return data["choices"][0]["message"]["content"]