from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
from uuid import UUID

class ForHerItemBase(BaseModel):
    type: str  # love_note | surprise | reminder | comfort_item | memory
    title: Optional[str] = None
    content: Optional[str] = None
    scheduled_date: Optional[date] = None
    is_completed: bool = False
    emoji: str = "❤️"
    category: Optional[str] = None

class ForHerItemCreate(ForHerItemBase):
    pass

class ForHerItemUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    scheduled_date: Optional[date] = None
    is_completed: Optional[bool] = None
    emoji: Optional[str] = None
    category: Optional[str] = None

class ForHerItemRead(ForHerItemBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True
