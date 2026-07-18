from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import uuid
from sqlalchemy.dialects.postgresql import UUID

class TTCLog(Base):
    __tablename__ = "ttc_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    log_date = Column(DateTime, nullable=False, default=func.now())
    cervical_mucus = Column(String)  # dry, sticky, creamy, watery, egg_white
    intercourse_dates = Column(JSON)  # array of dates
    test_reminder = Column(Boolean, default=False)
    ovulation_test = Column(Boolean, default=False)
    notes = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="ttc_logs")