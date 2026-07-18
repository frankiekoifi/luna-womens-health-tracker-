from pydantic import BaseModel
from typing import Optional
from datetime import date, time, datetime
from uuid import UUID

class MedicationBase(BaseModel):
    name: str
    dosage: str
    frequency: str = "daily"
    reminder_time: Optional[time] = None
    start_date: date
    end_date: Optional[date] = None
    active: bool = True

class MedicationCreate(MedicationBase):
    pass

class MedicationUpdate(BaseModel):
    name: Optional[str] = None
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    reminder_time: Optional[time] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    active: Optional[bool] = None

class MedicationRead(MedicationBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
