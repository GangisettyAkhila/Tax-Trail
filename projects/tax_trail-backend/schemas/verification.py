from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class VerificationResultResponse(BaseModel):
    id: str
    receipt_id: str
    wallet_address: str
    receipt_merchant: str
    receipt_amount: float
    receipt_date: str
    matched_description: Optional[str] = None
    matched_amount: Optional[float] = None
    matched_date: Optional[str] = None
    merchant_match_score: float
    amount_match_score: float
    date_match_score: float
    confidence_score: float
    status: str
    reason: str
    created_at: datetime

    class Config:
        from_attributes = True

class UnmatchedTransactionResponse(BaseModel):
    id: str
    statement_id: str
    transaction_date: str
    description: str
    amount: float
    transaction_type: str
    verification_status: str

    class Config:
        from_attributes = True

class VerificationPaymentDetailsResponse(BaseModel):
    payment_id: str
    wallet_address: str
    dataset_hash: str
    tx_id: str
    amount_paid_algo: float
    timestamp: str

class VerificationSummaryResponse(BaseModel):
    total_receipts: int
    total_transactions: int
    verified_count: int
    review_required_count: int
    unverified_count: int
    unverified_bank_transactions_count: int
    match_percentage: float
    records: List[VerificationResultResponse] = []
    unmatched_bank_transactions: List[UnmatchedTransactionResponse] = []
    payment_details: Optional[VerificationPaymentDetailsResponse] = None
