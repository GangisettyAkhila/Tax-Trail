from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime

class ReceiptCreate(BaseModel):
    wallet_address: str = Field(..., description="Connected Algorand wallet address")
    merchant_name: str = Field(..., min_length=1, description="Merchant name")
    amount: float = Field(..., gt=0, description="Exact receipt amount")
    currency: Optional[str] = "USD"
    purchase_date: str = Field(..., min_length=1, description="Date of purchase (YYYY-MM-DD)")
    category: str = Field(..., min_length=1, description="Receipt category")
    notes: Optional[str] = None
    status: Optional[str] = "uploaded"

    @field_validator('merchant_name', 'purchase_date', 'category')
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()

class ReceiptUpdate(BaseModel):
    merchant_name: Optional[str] = None
    amount: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

class ReceiptResponse(BaseModel):
    id: str
    wallet_address: str
    merchant_name: str
    amount: float
    currency: str
    purchase_date: str
    category: str
    notes: Optional[str] = None
    receipt_hash: str
    file_path: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ReceiptMetricsResponse(BaseModel):
    total_receipts: int
    total_amount: float
    verified_receipts: int
    pending_receipts: int

class CSVImportResult(BaseModel):
    imported: int
    failed: int
    errors: List[str] = []
