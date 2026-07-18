import uuid
from sqlalchemy import Column, String, Integer, Boolean, Date, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class PeriodLog(Base):
    __tablename__ = "period_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    start_date = Column(Date, nullable=False, index=True)
    end_date = Column(Date, nullable=True)
    
    flow = Column(String, default="medium", nullable=False)
    blood_color = Column(String, nullable=True)
    clotting = Column(Boolean, default=False)
    pain_level = Column(Integer, default=0, nullable=False)
    notes = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="period_logs")

    __table_args__ = (
        CheckConstraint("pain_level >= 0 AND pain_level <= 10", name="check_pain_range"),
        CheckConstraint("end_date IS NULL OR end_date >= start_date", name="check_period_dates"),
    )
