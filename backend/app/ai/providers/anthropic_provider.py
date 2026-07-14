"""
Anthropic Claude AI Provider.
"""

import httpx
from typing import List, Dict
from app.ai.provider import AIProvider
from app.config.settings import get_settings


class AnthropicProvider(AIProvider):
    """Anthropic Claude API provider implementation."""

    def __init__(self):
        settings = get_settings()
        self.api_key = settings.ANTHROPIC_API_KEY
        self.model = settings.MODEL_NAME or "claude-sonnet-4-20250514"
        self.base_url = "https://api.anthropic.com/v1"

    async def generate(
        self,
        messages: List[Dict[str, str]],
        system_prompt: str = "",
        temperature: float = 0.7,
        max_tokens: int = 1024,
    ) -> str:
        formatted_messages = [
            {"role": msg["role"], "content": msg["content"]}
            for msg in messages
        ]

        request_body = {
            "model": self.model,
            "messages": formatted_messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        if system_prompt:
            request_body["system"] = system_prompt

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{self.base_url}/messages",
                headers={
                    "x-api-key": self.api_key,
                    "anthropic-version": "2023-06-01",
                    "Content-Type": "application/json",
                },
                json=request_body,
            )
            response.raise_for_status()
            data = response.json()
            return data["content"][0]["text"]

    def get_provider_name(self) -> str:
        return "anthropic"
