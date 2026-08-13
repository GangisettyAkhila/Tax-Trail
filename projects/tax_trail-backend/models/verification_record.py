import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from models.base import Base

class VerificationRecord(Base):
    __tablename__ = "verification_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    wallet_address = Column(String(64), nullable=False, index=True)
    receipt_id = Column(String(36), ForeignKey("receipts.id", ondelete="CASCADE"), nullable=False, index=True)
    statement_id = Column(String(36), nullable=True)
    transaction_id = Column(String(36), nullable=True)
    
    receipt_merchant = Column(String(255), nullable=False)
    receipt_amount = Column(Float, nullable=False)
    receipt_date = Column(String(30), nullable=False)
    
    matched_description = Column(String(500), nullable=True)
    matched_amount = Column(Float, nullable=True)
    matched_date = Column(String(30), nullable=True)
    
    merchant_match_score = Column(Float, nullable=False, default=0.0)
    amount_match_score = Column(Float, nullable=False, default=0.0)
    date_match_score = Column(Float, nullable=False, default=0.0)
    confidence_score = Column(Float, nullable=False, default=0.0)
    
    status = Column(String(20), nullable=False, default="UNVERIFIED")  # VERIFIED, REVIEW_REQUIRED, UNVERIFIED
    reason = Column(String(500), nullable=False, default="No matching transaction found")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
