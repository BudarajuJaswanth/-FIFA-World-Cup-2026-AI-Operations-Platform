"""
Chat service.
Orchestrates AI conversations with memory, prompt routing, and response handling.
"""

import json
import logging
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.factory import get_ai_provider
from app.models.conversation import Conversation, Message
from app.models.stadium import Stadium
from app.prompts.templates import (
    navigation_prompt, crowd_prompt, transport_prompt,
    accessibility_prompt, sustainability_prompt, emergency_prompt,
    multilingual_prompt, volunteer_prompt,
)
from app.schemas.chat import ChatRequest, ChatResponse, MessageResponse, ConversationResponse

logger = logging.getLogger(__name__)

# Map assistant types to prompt generators
PROMPT_MAP = {
    "navigation": lambda ctx: navigation_prompt(ctx.get("stadium_name", ""), ctx.get("stadium_data", "")),
    "crowd": lambda ctx: crowd_prompt(ctx.get("stadium_name", ""), ctx.get("stadium_data", "")),
    "transport": lambda ctx: transport_prompt(ctx.get("stadium_name", ""), ctx.get("stadium_data", "")),
    "accessibility": lambda ctx: accessibility_prompt(ctx.get("stadium_name", ""), ctx.get("stadium_data", "")),
    "sustainability": lambda ctx: sustainability_prompt(ctx.get("stadium_name", ""), ctx.get("stadium_data", "")),
    "emergency": lambda ctx: emergency_prompt(ctx.get("stadium_name", ""), ctx.get("stadium_data", "")),
    "multilingual": lambda ctx: multilingual_prompt(),
    "volunteer": lambda ctx: volunteer_prompt(ctx.get("volunteer_name", ""), ctx.get("stadium_name", ""), ctx.get("stadium_data", "")),
}


async def process_chat(
    db: AsyncSession,
    request: ChatRequest,
    user_id: int,
) -> ChatResponse:
    """Process a chat message through the AI pipeline."""
    provider = get_ai_provider()

    # Build context
    context = {}
    if request.stadium_id:
        result = await db.execute(select(Stadium).where(Stadium.id == request.stadium_id))
        stadium = result.scalar_one_or_none()
        if stadium:
            context["stadium_name"] = stadium.name
            context["stadium_data"] = json.dumps({
                "zones": stadium.zones or [],
                "gates": stadium.gates or [],
                "amenities": stadium.amenities or [],
            })

    # Get or create conversation
    conversation = None
    if request.conversation_id:
        result = await db.execute(
            select(Conversation).where(
                Conversation.id == request.conversation_id,
                Conversation.user_id == user_id,
            )
        )
        conversation = result.scalar_one_or_none()

    if not conversation:
        conversation = Conversation(
            user_id=user_id,
            assistant_type=request.assistant_type,
            title=request.message[:100],
        )
        db.add(conversation)
        await db.flush()
        await db.refresh(conversation)

    # Save user message
    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message,
    )
    db.add(user_message)
    await db.flush()

    # Build message history for context
    result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation.id)
        .order_by(Message.created_at.desc())
        .limit(20)
    )
    history = result.scalars().all()
    history.reverse()

    messages = [{"role": msg.role, "content": msg.content} for msg in history]

    # Generate system prompt
    prompt_fn = PROMPT_MAP.get(request.assistant_type, PROMPT_MAP["navigation"])
    system_prompt = prompt_fn(context)

    # Call AI provider
    try:
        response_text = await provider.generate(
            messages=messages,
            system_prompt=system_prompt,
            temperature=0.7,
            max_tokens=1024,
        )
    except Exception as e:
        logger.error(f"AI provider error: {e}")
        response_text = "I apologize, but I'm experiencing a temporary issue. Please try again in a moment. If this persists, please contact venue staff for assistance."

    # Save assistant response
    assistant_message = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=response_text,
    )
    db.add(assistant_message)
    await db.flush()
    await db.refresh(assistant_message)

    return ChatResponse(
        conversation_id=conversation.id,
        message=MessageResponse.model_validate(assistant_message),
        assistant_type=request.assistant_type,
    )


async def get_conversation_history(
    db: AsyncSession,
    user_id: int,
    conversation_id: Optional[int] = None,
) -> List[ConversationResponse]:
    """Retrieve conversation history for a user."""
    query = select(Conversation).where(Conversation.user_id == user_id)
    if conversation_id:
        query = query.where(Conversation.id == conversation_id)
    query = query.order_by(Conversation.updated_at.desc())

    result = await db.execute(query)
    conversations = result.scalars().all()

    responses = []
    for conv in conversations:
        msg_result = await db.execute(
            select(Message)
            .where(Message.conversation_id == conv.id)
            .order_by(Message.created_at.asc())
        )
        messages = msg_result.scalars().all()

        responses.append(ConversationResponse(
            id=conv.id,
            assistant_type=conv.assistant_type,
            title=conv.title,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
            messages=[MessageResponse.model_validate(m) for m in messages],
        ))

    return responses


async def delete_conversation(db: AsyncSession, user_id: int, conversation_id: int) -> bool:
    """Delete a conversation and its messages."""
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id,
        )
    )
    conversation = result.scalar_one_or_none()
    if not conversation:
        return False

    # Delete messages first
    msg_result = await db.execute(
        select(Message).where(Message.conversation_id == conversation_id)
    )
    for msg in msg_result.scalars().all():
        await db.delete(msg)

    await db.delete(conversation)
    return True
