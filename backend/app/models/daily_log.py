import uuid
from sqlalchemy import Column, String, Integer, Boolean, Date, DateTime, Numeric, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class DailyLog(Base):
    __tablename__ = "daily_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    log_date = Column(Date, nullable=False, index=True)
    mood = Column(String, nullable=True)
    symptoms = Column(ARRAY(String), default=list, nullable=False)
    flow = Column(String, nullable=True)
    temperature = Column(Numeric(4, 2), nullable=True)
    weight = Column(Numeric(5, 2), nullable=True)
    cervical_mucus = Column(String, nullable=True)
    
    water_intake = Column(Integer, default=0, nullable=False)
    water_goal = Column(Integer, default=2000, nullable=False)
    
    sleep_hours = Column(Numeric(4, 2), nullable=True)
    sleep_quality = Column(Integer, nullable=True)
    
    intercourse = Column(Boolean, default=False)
    notes = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="daily_logs")
    exercise_logs = relationship("ExerciseLog", back_populates="daily_log", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("user_id", "log_date", name="uq_user_daily_log_date"),
    )
