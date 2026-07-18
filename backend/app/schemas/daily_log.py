from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID
from decimal import Decimal

class DailyLogBase(BaseModel):
    log_date: date
    mood: Optional[str] = None
    symptoms: List[str] = Field(default_factory=list)
    flow: Optional[str] = None
    temperature: Optional[Decimal] = None
    weight: Optional[Decimal] = None
    cervical_mucus: Optional[str] = None
    water_intake: int = Field(0, ge=0)
    water_goal: int = Field(2000, ge=500)
    sleep_hours: Optional[Decimal] = None
    sleep_quality: Optional[int] = Field(None, ge=1, le=5)
    intercourse: bool = False
    notes: Optional[str] = None

class DailyLogCreate(DailyLogBase):
    pass

class DailyLogUpdate(BaseModel):
    mood: Optional[str] = None
    symptoms: Optional[List[str]] = None
    flow: Optional[str] = None
    temperature: Optional[Decimal] = None
    weight: Optional[Decimal] = None
    cervical_mucus: Optional[str] = None
    water_intake: Optional[int] = Field(None, ge=0)
    water_goal: Optional[int] = Field(None, ge=500)
    sleep_hours: Optional[Decimal] = None
    sleep_quality: Optional[int] = Field(None, ge=1, le=5)
    intercourse: Optional[bool] = None
    notes: Optional[str] = None

class DailyLogRead(DailyLogBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
