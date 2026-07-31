from backend.services.llm_providers.base import LLMProvider


class DefaultFallbackLLMProvider(LLMProvider):

    def __init__(self, provider_name: str = "LLM"):
        self.provider_name = provider_name

    def generate_response(self, prompt: str, system_prompt: str = "") -> str:
        return (
            f"API Key for {self.provider_name} is not configured. "
            f"Please enter your key in API Key Settings to enable live LLM generation."
        )