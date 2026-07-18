from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import date, datetime
from uuid import UUID

class UserBase(BaseModel):
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    avatar_url: Optional[str] = None
    date_of_birth: Optional[date] = None
    cycle_length: Optional[int] = Field(None, ge=15, le=60)
    period_length: Optional[int] = Field(None, ge=1, le=15)
    last_period_start: Optional[date] = None
    mode: Optional[str] = None
    dark_mode: Optional[bool] = None
    notifications_enabled: Optional[bool] = None
    units: Optional[str] = None
    language: Optional[str] = None

class UserUpdate(UserBase):
    pass

class UserRead(BaseModel):
    id: UUID
    email: EmailStr
    name: str
    avatar_url: Optional[str] = None
    date_of_birth: Optional[date] = None
    cycle_length: int
    period_length: int
    last_period_start: date
    mode: str
    dark_mode: bool
    notifications_enabled: bool
    units: str
    language: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
