"""
Logging middleware.
Structured request/response logging with correlation IDs.
"""

import time
import uuid
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger("fifa2026")


class LoggingMiddleware(BaseHTTPMiddleware):
    """Middleware for structured request/response logging."""

    async def dispatch(self, request: Request, call_next):
        # Generate correlation ID
        correlation_id = str(uuid.uuid4())[:8]
        request.state.correlation_id = correlation_id

        start_time = time.time()
        method = request.method
        path = request.url.path

        # Log request
        logger.info(f"[{correlation_id}] → {method} {path}")

        try:
            response = await call_next(request)
            duration = round((time.time() - start_time) * 1000, 2)

            # Log response
            logger.info(
                f"[{correlation_id}] ← {method} {path} "
                f"status={response.status_code} duration={duration}ms"
            )

            # Add correlation ID to response headers
            response.headers["X-Correlation-ID"] = correlation_id
            return response

        except Exception as e:
            duration = round((time.time() - start_time) * 1000, 2)
            logger.error(
                f"[{correlation_id}] ✗ {method} {path} "
                f"error={str(e)} duration={duration}ms"
            )
            raise
