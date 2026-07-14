"""
Pydantic schemas for Chat / Conversation DTOs.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from datetime import datetime


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    assistant_type: str = Field("navigation", pattern=r"^(navigation|crowd|transport|accessibility|sustainability|emergency|multilingual|volunteer)$")
    conversation_id: Optional[int] = None
    stadium_id: Optional[int] = None
    language: str = Field("en", max_length=10)


class MessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ChatResponse(BaseModel):
    conversation_id: int
    message: MessageResponse
    assistant_type: str


class ConversationResponse(BaseModel):
    id: int
    assistant_type: str
    title: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    messages: List[MessageResponse] = []

    model_config = ConfigDict(from_attributes=True)


class ConversationListResponse(BaseModel):
    id: int
    assistant_type: str
    title: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
