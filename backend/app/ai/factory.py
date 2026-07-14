"""
AI Provider factory.
Reads AI_PROVIDER from environment and returns the configured provider.
Falls back to mock provider for development.
"""

import logging
from app.ai.provider import AIProvider
from app.ai.mock_provider import MockAIProvider
from app.config.settings import get_settings

logger = logging.getLogger(__name__)

_provider_instance: AIProvider = None


def get_ai_provider() -> AIProvider:
    """Return a singleton AI provider instance based on configuration."""
    global _provider_instance

    if _provider_instance is not None:
        return _provider_instance

    settings = get_settings()
    provider_name = settings.AI_PROVIDER.lower()

    try:
        if provider_name == "openai" and settings.OPENAI_API_KEY:
            from app.ai.providers.openai_provider import OpenAIProvider
            _provider_instance = OpenAIProvider()
            logger.info("AI Provider initialized: OpenAI")

        elif provider_name == "gemini" and settings.GEMINI_API_KEY:
            from app.ai.providers.gemini_provider import GeminiProvider
            _provider_instance = GeminiProvider()
            logger.info("AI Provider initialized: Gemini")

        elif provider_name == "anthropic" and settings.ANTHROPIC_API_KEY:
            from app.ai.providers.anthropic_provider import AnthropicProvider
            _provider_instance = AnthropicProvider()
            logger.info("AI Provider initialized: Anthropic")

        elif provider_name == "ollama":
            from app.ai.providers.ollama_provider import OllamaProvider
            _provider_instance = OllamaProvider()
            logger.info("AI Provider initialized: Ollama")

        else:
            _provider_instance = MockAIProvider()
            logger.info("AI Provider initialized: Mock (no API keys configured)")

    except Exception as e:
        logger.warning(f"Failed to initialize {provider_name} provider: {e}. Falling back to mock.")
        _provider_instance = MockAIProvider()

    return _provider_instance
