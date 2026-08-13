from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class StatementTransactionResponse(BaseModel):
    id: str
    statement_id: str
    transaction_date: str
    description: str
    amount: float
    transaction_type: str
    verification_status: str
    created_at: datetime

    class Config:
        from_attributes = True

class StatementResponse(BaseModel):
    id: str
    wallet_address: str
    bank_name: str
    account_holder: str
    account_number_masked: str
    statement_period: str
    file_name: str
    statement_type: str
    total_transactions: int
    upload_date: datetime
    status: str

    class Config:
        from_attributes = True

class StatementDetailResponse(StatementResponse):
    transactions: List[StatementTransactionResponse] = []

class StatementMetricsResponse(BaseModel):
    statements_uploaded: int
    total_transactions: int
    matched_transactions: int
    unmatched_transactions: int

class CSVStatementImportResult(BaseModel):
    imported: int
    failed: int
    errors: List[str] = []
