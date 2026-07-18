import uuid
from sqlalchemy import Column, String, Integer, Boolean, Date, DateTime, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum

class TrackingMode(str, enum.Enum):
    tracking = "tracking"
    pregnancy = "pregnancy"
    ttc = "ttc"

class Units(str, enum.Enum):
    metric = "metric"
    imperial = "imperial"

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    avatar_url = Column(String, nullable=True)
    date_of_birth = Column(Date, nullable=True)
    
    # Cycle Parameters
    cycle_length = Column(Integer, default=29, nullable=False)
    period_length = Column(Integer, default=5, nullable=False)
    last_period_start = Column(Date, nullable=False, default=func.current_date())
    mode = Column(SQLEnum(TrackingMode), default=TrackingMode.tracking, nullable=False)
    
    # Preferences
    dark_mode = Column(Boolean, default=False)
    notifications_enabled = Column(Boolean, default=True)
    units = Column(SQLEnum(Units), default=Units.metric)
    language = Column(String, default="en")
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    period_logs = relationship("PeriodLog", back_populates="user", cascade="all, delete-orphan")
    daily_logs = relationship("DailyLog", back_populates="user", cascade="all, delete-orphan")
    exercise_logs = relationship("ExerciseLog", back_populates="user", cascade="all, delete-orphan")
    medications = relationship("Medication", back_populates="user", cascade="all, delete-orphan")
    journal_entries = relationship("JournalEntry", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    partner_shares = relationship("PartnerShare", foreign_keys="[PartnerShare.user_id]", back_populates="user", cascade="all, delete-orphan")
    for_her_items = relationship("ForHerItem", back_populates="user", cascade="all, delete-orphan")
    pregnancy_logs = relationship("PregnancyLog", back_populates="user", cascade="all, delete-orphan")

    weight_logs = relationship("WeightLog", back_populates="user", cascade="all, delete-orphan")
    ttc_logs = relationship("TTCLog", back_populates="user", cascade="all, delete-orphan")
