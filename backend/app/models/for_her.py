import uuid
from sqlalchemy import Column, String, Boolean, Date, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class ForHerItem(Base):
    __tablename__ = "for_her_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # type: love_note | surprise | reminder | comfort_item | memory
    type = Column(String, nullable=False, index=True)
    title = Column(String, nullable=True)
    content = Column(String, nullable=True)
    scheduled_date = Column(Date, nullable=True)
    is_completed = Column(Boolean, default=False)
    emoji = Column(String, default="❤️")
    category = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = relationship("User", back_populates="for_her_items")
