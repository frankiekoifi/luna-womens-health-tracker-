from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from uuid import UUID

class WeightLogBase(BaseModel):
    weight: float = Field(..., ge=20, le=300)
    height: Optional[float] = Field(None, ge=50, le=300)
    bmi: Optional[float] = None
    log_date: Optional[datetime] = None
    notes: Optional[str] = None

class WeightLogCreate(WeightLogBase):
    pass

class WeightLogUpdate(BaseModel):
    weight: Optional[float] = Field(None, ge=20, le=300)
    height: Optional[float] = Field(None, ge=50, le=300)
    bmi: Optional[float] = None
    notes: Optional[str] = None

class WeightLogRead(WeightLogBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True