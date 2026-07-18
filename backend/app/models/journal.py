import uuid
from sqlalchemy import Column, String, Date, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    entry_date = Column(Date, nullable=False, default=func.current_date(), index=True)
    title = Column(String, nullable=True)
    content = Column(String, nullable=False)
    mood = Column(String, nullable=True)
    
    tags = Column(ARRAY(String), default=list, nullable=False)
    photos_urls = Column(ARRAY(String), default=list, nullable=False)
    voice_note_url = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="journal_entries")
