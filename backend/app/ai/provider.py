"""
Abstract AI Provider interface.
All AI providers must implement this contract.
"""

from abc import ABC, abstractmethod
from typing import List, Dict, Optional


class AIProvider(ABC):
    """Base class for all AI providers."""

    @abstractmethod
    async def generate(
        self,
        messages: List[Dict[str, str]],
        system_prompt: str = "",
        temperature: float = 0.7,
        max_tokens: int = 1024,
    ) -> str:
        """
        Generate a completion from the AI model.

        Args:
            messages: List of {"role": "user"|"assistant", "content": "..."} dicts
            system_prompt: System-level instruction for the model
            temperature: Sampling temperature (0.0 - 1.0)
            max_tokens: Maximum tokens in the response

        Returns:
            Generated text response
        """
        pass

    @abstractmethod
    def get_provider_name(self) -> str:
        """Return the name of this provider."""
        pass
