import uuid
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class PartnerShare(Base):
    __tablename__ = "partner_shares"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    partner_email = Column(String, nullable=False, index=True)
    partner_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    status = Column(String, default="pending", nullable=False)
    
    # Granular privacy sharing toggles
    share_current_cycle = Column(Boolean, default=True)
    share_period_countdown = Column(Boolean, default=True)
    share_mood = Column(Boolean, default=False)
    share_symptoms = Column(Boolean, default=False)
    share_support_suggestions = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", foreign_keys=[user_id], back_populates="partner_shares")
    partner_user = relationship("User", foreign_keys=[partner_user_id])

    __table_args__ = (
        UniqueConstraint("user_id", "partner_email", name="uq_user_partner_email"),
    )
