import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime
from sqlalchemy.orm import relationship
from models.base import Base

class Statement(Base):
    __tablename__ = "statements"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    wallet_address = Column(String(64), nullable=False, index=True)
    bank_name = Column(String(255), nullable=False)
    account_holder = Column(String(255), nullable=False)
    account_number_masked = Column(String(64), nullable=False)
    statement_period = Column(String(100), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=True)
    statement_type = Column(String(20), nullable=False, default="PDF")  # PDF, CSV
    total_transactions = Column(Integer, nullable=False, default=0)
    upload_date = Column(DateTime, default=datetime.utcnow)
    status = Column(String(20), nullable=False, default="UPLOADED")  # UPLOADED, PROCESSED, MATCHED, VERIFIED
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    transactions = relationship("StatementTransaction", back_populates="statement", cascade="all, delete-orphan")
