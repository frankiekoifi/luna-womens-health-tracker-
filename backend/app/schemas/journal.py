from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID

class JournalEntryBase(BaseModel):
    entry_date: date
    title: Optional[str] = None
    content: str
    mood: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    photos_urls: List[str] = Field(default_factory=list)
    voice_note_url: Optional[str] = None

class JournalEntryCreate(JournalEntryBase):
    pass

class JournalEntryUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    mood: Optional[str] = None
    tags: Optional[List[str]] = None
    photos_urls: Optional[List[str]] = None
    voice_note_url: Optional[str] = None

class JournalEntryRead(JournalEntryBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
