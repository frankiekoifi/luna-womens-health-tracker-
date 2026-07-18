from pydantic import BaseModel, Field
from datetime import datetime, date
from typing import Optional, List
from uuid import UUID

class TTCLogBase(BaseModel):
    log_date: Optional[datetime] = None
    cervical_mucus: Optional[str] = Field(None, pattern="^(dry|sticky|creamy|watery|egg_white)$")
    intercourse_dates: Optional[List[date]] = []
    test_reminder: Optional[bool] = False
    ovulation_test: Optional[bool] = False
    notes: Optional[str] = None

class TTCLogCreate(TTCLogBase):
    pass

class TTCLogUpdate(BaseModel):
    cervical_mucus: Optional[str] = None
    intercourse_dates: Optional[List[date]] = None
    test_reminder: Optional[bool] = None
    ovulation_test: Optional[bool] = None
    notes: Optional[str] = None

class TTCLogRead(TTCLogBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True