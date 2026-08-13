import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, Text
from models.base import Base

class Receipt(Base):
    __tablename__ = "receipts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    wallet_address = Column(String(64), nullable=False, index=True)
    merchant_name = Column(String(255), nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), nullable=False, default="USD")
    purchase_date = Column(String(30), nullable=False)
    category = Column(String(100), nullable=False)
    notes = Column(Text, nullable=True)
    receipt_hash = Column(String(64), nullable=False, index=True)
    file_path = Column(String(500), nullable=True)
    status = Column(String(20), nullable=False, default="uploaded")  # draft, uploaded, verified, rejected
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
