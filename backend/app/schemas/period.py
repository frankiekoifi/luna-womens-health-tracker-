from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from uuid import UUID

class PeriodLogBase(BaseModel):
    start_date: date
    end_date: Optional[date] = None
    flow: str = "medium"
    blood_color: Optional[str] = None
    clotting: bool = False
    pain_level: int = Field(0, ge=0, le=10)
    notes: Optional[str] = None

class PeriodLogCreate(PeriodLogBase):
    pass

class PeriodLogUpdate(BaseModel):
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    flow: Optional[str] = None
    blood_color: Optional[str] = None
    clotting: Optional[bool] = None
    pain_level: Optional[int] = Field(None, ge=0, le=10)
    notes: Optional[str] = None

class PeriodLogRead(PeriodLogBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
