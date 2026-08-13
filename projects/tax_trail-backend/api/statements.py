import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional

from database.session import get_db
from schemas.statement import (
    StatementResponse,
    StatementDetailResponse,
    StatementMetricsResponse,
    CSVStatementImportResult
)
from services.statement_service import (
    create_pdf_statement,
    process_csv_statement,
    get_statements_by_wallet,
    get_statement_by_id,
    delete_statement_record,
    calculate_statement_metrics,
    clear_sample_statements,
    seed_sample_statements,
    ALLOWED_STATEMENT_EXTENSIONS,
    MAX_STATEMENT_FILE_SIZE
)

router = APIRouter(prefix="/statements", tags=["Statements"])

STATEMENT_UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", "statements")
os.makedirs(STATEMENT_UPLOAD_DIR, exist_ok=True)

def validate_wallet(wallet_address: str):
    """Enforces mandatory wallet requirement on backend."""
    if not wallet_address or not wallet_address.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Wallet Required. Connect an Algorand wallet to continue."
        )
    return wallet_address.strip()

@router.post("/upload-pdf", response_model=StatementResponse, status_code=status.HTTP_201_CREATED)
async def upload_pdf_statement(
    wallet_address: str = Form(...),
    bank_name: str = Form(...),
    account_holder: str = Form(...),
    account_number: str = Form(...),
    statement_period: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload bank statement PDF (PDF only, up to 20MB)."""
    validate_wallet(wallet_address)

    _, ext = os.path.splitext(file.filename.lower())
    if ext != ".pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Only PDF files are allowed for PDF uploads."
        )

    contents = await file.read()
    if len(contents) > MAX_STATEMENT_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of 20MB ({len(contents) / (1024*1024):.2f}MB)"
        )

    file_id = f"{wallet_address[:6]}_stmt_{os.path.basename(file.filename)}"
    file_path = os.path.join(STATEMENT_UPLOAD_DIR, file_id)
    with open(file_path, "wb") as f:
        f.write(contents)

    try:
        return create_pdf_statement(
            db=db,
            wallet_address=wallet_address,
            bank_name=bank_name,
            account_holder=account_holder,
            account_number=account_number,
            statement_period=statement_period,
            file_name=file.filename,
            file_path=file_path
        )
    except ValueError as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/import-csv", response_model=StatementResponse, status_code=status.HTTP_201_CREATED)
async def import_csv_statement(
    wallet_address: str = Form(...),
    bank_name: str = Form(...),
    account_holder: str = Form(...),
    account_number: str = Form(...),
    statement_period: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Import statement transactions from CSV file (date,description,amount,type)."""
    validate_wallet(wallet_address)

    _, ext = os.path.splitext(file.filename.lower())
    if ext != ".csv":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Only .csv files are allowed for CSV statement imports."
        )

    contents = await file.read()
    if len(contents) > MAX_STATEMENT_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of 20MB ({len(contents) / (1024*1024):.2f}MB)"
        )

    try:
        csv_text = contents.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid text encoding in CSV file")

    file_id = f"{wallet_address[:6]}_csvstmt_{os.path.basename(file.filename)}"
    file_path = os.path.join(STATEMENT_UPLOAD_DIR, file_id)
    with open(file_path, "wb") as f:
        f.write(contents)

    try:
        statement, imported, failed, errors = process_csv_statement(
            db=db,
            wallet_address=wallet_address,
            bank_name=bank_name,
            account_holder=account_holder,
            account_number=account_number,
            statement_period=statement_period,
            file_name=file.filename,
            csv_text=csv_text,
            file_path=file_path
        )
        return statement
    except ValueError as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/", response_model=List[StatementResponse])
def list_statements(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """List all bank statements belonging to a connected wallet."""
    validate_wallet(wallet_address)
    return get_statements_by_wallet(db, wallet_address)

@router.get("/metrics", response_model=StatementMetricsResponse)
def get_metrics(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Get database-driven summary metrics for bank statements."""
    validate_wallet(wallet_address)
    return calculate_statement_metrics(db, wallet_address)

@router.delete("/clear-sample")
def clear_sample_data(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Clear demo bank statements for connected wallet."""
    validate_wallet(wallet_address)
    deleted_count = clear_sample_statements(db, wallet_address)
    return {"status": "success", "deleted": deleted_count, "message": f"Cleared {deleted_count} statement records."}

@router.post("/seed-sample", response_model=StatementResponse)
def seed_sample_data(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Seed sample demo bank statement dataset for connected wallet."""
    validate_wallet(wallet_address)
    try:
        return seed_sample_statements(db, wallet_address)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/{statement_id}", response_model=StatementDetailResponse)
def get_statement_details(
    statement_id: str,
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Get detailed statement view with transactions list."""
    validate_wallet(wallet_address)
    statement = get_statement_by_id(db, statement_id, wallet_address)
    if not statement:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Statement not found")
    return statement

@router.delete("/{statement_id}")
def delete_statement(
    statement_id: str,
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Delete bank statement record and its transactions permanently."""
    validate_wallet(wallet_address)
    try:
        delete_statement_record(db, statement_id, wallet_address)
        return {"status": "success", "message": "Bank statement deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
