"""API dependencies."""

from __future__ import annotations

from fastapi import Header, HTTPException, status

from app.core.config import get_settings


async def optional_auth(x_api_key: str | None = Header(default=None)) -> None:
    settings = get_settings()
    if not settings.require_auth:
        return
    if not settings.api_key or x_api_key != settings.api_key:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key")
