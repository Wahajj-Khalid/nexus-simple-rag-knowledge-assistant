import httpx
from backend.core.config import settings
from backend.services.llm_providers.base import LLMProvider
from backend.services.llm_providers.default import DefaultFallbackLLMProvider


class GeminiLLMProvider(LLMProvider):

    def __init__(self, model_name: str = "gemini-2.0-flash", api_key: str = ""):
        self.model_name = "gemini-2.0-flash" if "2.5" in model_name or "1.5" in model_name else model_name
        self.api_key = api_key or settings.GEMINI_API_KEY
        self.fallback = DefaultFallbackLLMProvider("Google Gemini")

    def generate_response(self, prompt: str, system_prompt: str = "") -> str:
        if not self.api_key:
            return self.fallback.generate_response(prompt, system_prompt)

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={self.api_key}"
        headers = {"Content-Type": "application/json"}

        contents = []
        if system_prompt:
            contents.append({"role": "user", "parts": [{"text": f"System Context: {system_prompt}"}]})
            contents.append({"role": "model", "parts": [{"text": "Understood. I will strictly adhere to these instructions."}]})
        
        contents.append({"role": "user", "parts": [{"text": prompt}]})

        payload = {"contents": contents}

        try:
            with httpx.Client(timeout=45.0) as client:
                resp = client.post(url, json=payload, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    return data["candidates"][0]["content"]["parts"][0]["text"]
                elif resp.status_code in [404, 400]:
                    # Automatic fallback to gemini-1.5-flash-latest
                    fallback_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key={self.api_key}"
                    retry_resp = client.post(fallback_url, json=payload, headers=headers)
                    if retry_resp.status_code == 200:
                        retry_data = retry_resp.json()
                        return retry_data["candidates"][0]["content"]["parts"][0]["text"]

                return f"Gemini API Error ({resp.status_code}): {resp.text}"
        except Exception as e:
            return f"Failed to connect to Gemini API: {str(e)}"