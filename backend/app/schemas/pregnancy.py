from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional, List
from uuid import UUID

class Appointment(BaseModel):
    id: str
    title: str
    date: str
    done: bool

class PregnancyLogBase(BaseModel):
    due_date: date
    current_week: Optional[int] = 0
    appointments: Optional[List[Appointment]] = []
    notes: Optional[str] = None
    trimester: Optional[str] = None
    symptoms: Optional[List[str]] = []

class PregnancyLogCreate(PregnancyLogBase):
    pass

class PregnancyLogUpdate(BaseModel):
    due_date: Optional[date] = None
    current_week: Optional[int] = None
    appointments: Optional[List[Appointment]] = None
    notes: Optional[str] = None
    trimester: Optional[str] = None
    symptoms: Optional[List[str]] = None

class PregnancyLogRead(PregnancyLogBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True