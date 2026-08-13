import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional

from database.session import get_db
from schemas.receipt import (
    ReceiptCreate,
    ReceiptUpdate,
    ReceiptResponse,
    ReceiptMetricsResponse,
    CSVImportResult
)
from services.receipt_service import (
    create_receipt_record,
    get_receipts_by_wallet,
    get_receipt_by_id,
    update_receipt_record,
    delete_receipt_record,
    clear_sample_receipts,
    calculate_wallet_metrics,
    process_csv_import,
    ALLOWED_EXTENSIONS,
    MAX_FILE_SIZE
)

router = APIRouter(prefix="/receipts", tags=["Receipts"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

def validate_wallet(wallet_address: str):
    """Enforces mandatory wallet requirement on backend."""
    if not wallet_address or not wallet_address.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Wallet Required. Connect an Algorand wallet to continue."
        )
    return wallet_address.strip()

@router.post("/", response_model=ReceiptResponse, status_code=status.HTTP_201_CREATED)
def create_receipt(receipt_in: ReceiptCreate, db: Session = Depends(get_db)):
    """Create a manual receipt record for a connected wallet."""
    validate_wallet(receipt_in.wallet_address)
    try:
        receipt = create_receipt_record(db, receipt_in)
        return receipt
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Database error: {str(e)}")

@router.get("/", response_model=List[ReceiptResponse])
def list_receipts(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """List all receipts belonging to a connected wallet."""
    validate_wallet(wallet_address)
    return get_receipts_by_wallet(db, wallet_address)

@router.get("/metrics", response_model=ReceiptMetricsResponse)
def get_metrics(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Get database-driven metrics for a connected wallet."""
    validate_wallet(wallet_address)
    return calculate_wallet_metrics(db, wallet_address)

@router.delete("/clear-sample")
def clear_sample_data(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Clear sample demo data for connected wallet."""
    validate_wallet(wallet_address)
    deleted_count = clear_sample_receipts(db, wallet_address)
    return {"status": "success", "deleted": deleted_count, "message": f"Cleared {deleted_count} sample records."}

@router.get("/{receipt_id}", response_model=ReceiptResponse)
def get_receipt(
    receipt_id: str,
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Get single receipt by ID for a connected wallet."""
    validate_wallet(wallet_address)
    receipt = get_receipt_by_id(db, receipt_id, wallet_address)
    if not receipt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Receipt not found")
    return receipt

@router.put("/{receipt_id}", response_model=ReceiptResponse)
def update_receipt(
    receipt_id: str,
    update_in: ReceiptUpdate,
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Edit receipt fields and automatically regenerate receipt SHA-256 hash."""
    validate_wallet(wallet_address)
    try:
        return update_receipt_record(db, receipt_id, wallet_address, update_in)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.delete("/{receipt_id}")
def delete_receipt(
    receipt_id: str,
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Delete receipt record permanently."""
    validate_wallet(wallet_address)
    try:
        delete_receipt_record(db, receipt_id, wallet_address)
        return {"status": "success", "message": "Receipt deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/upload", response_model=ReceiptResponse, status_code=status.HTTP_201_CREATED)
async def upload_receipt_file(
    wallet_address: str = Form(...),
    merchant_name: str = Form(...),
    amount: float = Form(...),
    purchase_date: str = Form(...),
    category: str = Form(...),
    notes: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload document/image receipt file (JPG, JPEG, PNG, WEBP, PDF up to 10MB)."""
    validate_wallet(wallet_address)
    
    _, ext = os.path.splitext(file.filename.lower())
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of 10MB ({len(contents) / (1024*1024):.2f}MB)"
        )

    file_id = f"{wallet_address[:6]}_{os.path.basename(file.filename)}"
    file_path = os.path.join(UPLOAD_DIR, file_id)
    with open(file_path, "wb") as f:
        f.write(contents)

    receipt_in = ReceiptCreate(
        wallet_address=wallet_address,
        merchant_name=merchant_name,
        amount=amount,
        purchase_date=purchase_date,
        category=category,
        notes=notes,
        status="uploaded"
    )

    try:
        return create_receipt_record(db, receipt_in, file_path=file_path)
    except ValueError as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/import-csv", response_model=CSVImportResult)
async def import_csv_receipts(
    wallet_address: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Import bulk receipts from CSV file (merchant,amount,date,category)."""
    validate_wallet(wallet_address)

    contents = await file.read()
    try:
        csv_text = contents.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid text encoding in CSV file")

    imported, failed, errors = process_csv_import(db, wallet_address, csv_text)

    return CSVImportResult(
        imported=imported,
        failed=failed,
        errors=errors
    )
