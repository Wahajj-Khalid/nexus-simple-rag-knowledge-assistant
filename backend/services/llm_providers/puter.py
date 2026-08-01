import httpx
from backend.services.llm_providers.base import LLMProvider


class PuterLLMProvider(LLMProvider):

    def __init__(self, model_name: str = "gpt-4o-mini", api_key: str = ""):
        self.model_name = model_name
        self.api_key = api_key

    def _format_model_name(self, raw_model: str) -> str:
        clean = raw_model.lower().strip()
        if "gpt" in clean and not clean.startswith("openai/"):
            return f"openai/{clean}"
        elif "claude" in clean and not clean.startswith("anthropic/"):
            return f"anthropic/{clean}"
        return raw_model

    def generate_response(self, prompt: str, system_prompt: str = "") -> str:
        if not self.api_key:
            return (
                f"Puter AI Token is required to access {self.model_name}. "
                "Please copy your Puter Auth Token from puter.com and paste it in API Key Settings."
            )

        url = "https://api.puter.com/puterai/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key.strip()}",
            "Content-Type": "application/json"
        }

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        formatted_model = self._format_model_name(self.model_name)

        payload = {
            "model": formatted_model,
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

                # Retry with un-prefixed model name if 400 or 404
                if resp.status_code in [400, 404]:
                    payload["model"] = self.model_name
                    retry_resp = client.post(url, json=payload, headers=headers)
                    if retry_resp.status_code == 200:
                        retry_data = retry_resp.json()
                        return retry_data["choices"][0]["message"]["content"]

                return f"Puter AI Error ({resp.status_code}): {resp.text}"
        except Exception as e:
            return f"Failed to connect to Puter AI provider: {str(e)}"