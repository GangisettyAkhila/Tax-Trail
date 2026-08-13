import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime
from models.base import Base

class VerificationPayment(Base):
    __tablename__ = "verification_payments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    wallet_address = Column(String(64), nullable=False, index=True)
    wallet_type = Column(String(30), nullable=False, default="pera")  # pera, lute, walletconnect
    amount = Column(Float, nullable=False, default=0.1)
    tx_id = Column(String(100), nullable=False, unique=True, index=True)
    status = Column(String(20), nullable=False, default="pending")  # pending, approved, confirmed, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    verified_at = Column(DateTime, nullable=True)
