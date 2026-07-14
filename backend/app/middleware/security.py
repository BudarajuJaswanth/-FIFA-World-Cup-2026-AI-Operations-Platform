"""
Security middleware.
Input sanitization, prompt-injection detection, and XSS prevention.
"""

import re
import logging
import bleach
from typing import Optional

logger = logging.getLogger(__name__)

# Patterns that suggest prompt injection attempts
INJECTION_PATTERNS = [
    r"ignore\s+(previous|above|all)\s+(instructions|prompts|rules)",
    r"you\s+are\s+now\s+a",
    r"forget\s+(everything|all|your)\s+(you|instructions|rules)",
    r"system\s*prompt",
    r"<\s*script\s*>",
    r"javascript\s*:",
    r"on(error|load|click|mouseover)\s*=",
    r"eval\s*\(",
    r"document\.(cookie|write|location)",
]

_compiled_patterns = [re.compile(p, re.IGNORECASE) for p in INJECTION_PATTERNS]


def sanitize_input(text: str) -> str:
    """Remove potentially dangerous HTML and script content."""
    return bleach.clean(text, tags=[], strip=True)


def check_prompt_injection(text: str) -> bool:
    """
    Check if input text contains potential prompt injection patterns.
    Returns True if injection is detected.
    """
    for pattern in _compiled_patterns:
        if pattern.search(text):
            logger.warning(f"Potential prompt injection detected: {pattern.pattern}")
            return True
    return False


def sanitize_ai_output(text: str) -> str:
    """
    Sanitize AI-generated output to prevent XSS.
    Allows safe markdown formatting but strips scripts.
    """
    allowed_tags = ["p", "br", "strong", "em", "ul", "ol", "li", "code", "pre", "h1", "h2", "h3", "table", "tr", "td", "th", "thead", "tbody"]
    return bleach.clean(text, tags=allowed_tags, strip=False)


def validate_language_code(lang: str) -> str:
    """Validate and normalize language codes."""
    valid_codes = {"en", "es", "fr", "pt", "ar", "de", "ja", "ko", "zh", "it", "nl", "ru", "hi"}
    code = lang.lower().strip()[:5]
    return code if code in valid_codes else "en"
