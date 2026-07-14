"""
Chat API routes.
AI-powered conversation endpoints.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.schemas.chat import ChatRequest, ChatResponse, ConversationListResponse, ConversationResponse
from app.services.chat_service import process_chat, get_conversation_history, delete_conversation
from app.middleware.auth_middleware import get_current_user, get_current_user_optional
from app.middleware.security import sanitize_input, check_prompt_injection

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("", response_model=ChatResponse)
async def send_message(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user_optional),
):
    """Send a message to an AI assistant and receive a response."""
    # Sanitize input
    clean_message = sanitize_input(request.message)

    # Check for prompt injection
    if check_prompt_injection(clean_message):
        raise HTTPException(
            status_code=400,
            detail="Message contains potentially unsafe content. Please rephrase.",
        )

    request.message = clean_message
    user_id = user.id if user else 0  # Allow anonymous chat with user_id=0

    return await process_chat(db, request, user_id)


@router.get("/history", response_model=List[ConversationListResponse])
async def get_history(
    conversation_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    """Get conversation history for the authenticated user."""
    conversations = await get_conversation_history(db, user.id, conversation_id)
    return [
        ConversationListResponse(
            id=c.id,
            assistant_type=c.assistant_type,
            title=c.title,
            created_at=c.created_at,
            updated_at=c.updated_at,
        )
        for c in conversations
    ]


@router.get("/history/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    """Get a specific conversation with all messages."""
    conversations = await get_conversation_history(db, user.id, conversation_id)
    if not conversations:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversations[0]


@router.delete("/history/{conversation_id}", status_code=204)
async def delete_history(
    conversation_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    """Delete a conversation and all its messages."""
    deleted = await delete_conversation(db, user.id, conversation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found")
