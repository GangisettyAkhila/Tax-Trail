from pydantic import BaseModel
from typing import List, Optional, Any

class GenerateProofRequest(BaseModel):
    wallet_address: str
    tx_id: Optional[str] = None

class ProofResponse(BaseModel):
    id: str
    wallet_address: str
    proof_hash: str
    hash_algorithm: str
    tx_id: str
    round_number: int
    network: str
    status: str
    record_count: int
    canonical_payload: Optional[str] = None
    created_at: str

    class Config:
        from_attributes = True

class ProofSummaryResponse(BaseModel):
    total_proofs: int
    latest_proof_status: str
    total_verified_records: int
    blockchain_transactions_count: int
    proofs: List[ProofResponse]
