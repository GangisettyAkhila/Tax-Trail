import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Text, DateTime
from models.base import Base

class Proof(Base):
    __tablename__ = "proofs"

    id = Column(String(36), primary_key=True, default=lambda: f"prf_{uuid.uuid4().hex[:10]}")
    wallet_address = Column(String(64), nullable=False, index=True)
    proof_hash = Column(String(64), nullable=False, index=True)
    hash_algorithm = Column(String(20), nullable=False, default="SHA-256")
    tx_id = Column(String(100), nullable=False, unique=True, index=True)
    round_number = Column(Integer, nullable=False, default=0)
    network = Column(String(30), nullable=False, default="algorand-testnet")
    status = Column(String(20), nullable=False, default="confirmed")  # pending, confirmed, failed
    record_count = Column(Integer, nullable=False, default=0)
    canonical_payload = Column(Text, nullable=True)  # JSON representation of normalized records
    created_at = Column(DateTime, default=datetime.utcnow)
