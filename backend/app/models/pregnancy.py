from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, JSON, Date
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import uuid
from sqlalchemy.dialects.postgresql import UUID

class PregnancyLog(Base):
    __tablename__ = "pregnancy_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    due_date = Column(Date, nullable=False)
    current_week = Column(Integer, nullable=False, default=0)
    appointments = Column(JSON, default=list)  # List of appointments
    notes = Column(String, nullable=True)
    trimester = Column(String, nullable=True)  # 1st, 2nd, 3rd
    symptoms = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="pregnancy_logs")