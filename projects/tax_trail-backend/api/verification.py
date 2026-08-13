import csv
import io
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from typing import List

from database.session import get_db
from schemas.verification import VerificationResultResponse, VerificationSummaryResponse
from services.verification_service import run_verification_engine, get_verification_summary
from models.verification_record import VerificationRecord
from models.receipt import Receipt
from x402.middleware.x402_middleware import enforce_x402_verification_payment
from x402.services.payment_service import calculate_dataset_hash, check_verification_access

router = APIRouter(prefix="/verify", tags=["Verification"])

def validate_wallet(wallet_address: str):
    if not wallet_address or not wallet_address.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Wallet Required. Connect an Algorand wallet to continue."
        )
    return wallet_address.strip()

@router.post("/start")
def start_verification_flow(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Step 1 of Verification Flow: Checks x402 payment gating.
    If unpaid or dataset changed, raises HTTP 402 Payment Required with metadata payload.
    """
    clean_wallet = validate_wallet(wallet_address)
    payment_rec = enforce_x402_verification_payment(clean_wallet, db)
    return {
        "status": "payment_verified",
        "message": "x402 Payment Access Granted. Verification unlocked!",
        "payment_id": payment_rec.id,
        "tx_id": payment_rec.tx_id,
        "dataset_hash": payment_rec.dataset_hash
    }

@router.post("/run", response_model=VerificationSummaryResponse)
def run_verification(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Triggers automated verification engine protected by x402 payment gating."""
    clean_wallet = validate_wallet(wallet_address)
    
    # x402 Payment Protection Check
    enforce_x402_verification_payment(clean_wallet, db)

    run_verification_engine(db, clean_wallet)
    return get_verification_summary(db, clean_wallet)

@router.get("/summary", response_model=VerificationSummaryResponse)
def get_summary(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Gets verification summary and detailed record comparison breakdown."""
    clean_wallet = validate_wallet(wallet_address)
    summary = get_verification_summary(db, clean_wallet)
    
    # If no records generated yet and dataset is paid, auto-run engine
    d_hash = calculate_dataset_hash(db, clean_wallet)
    paid_rec = check_verification_access(db, clean_wallet, d_hash)
    if paid_rec and summary["total_receipts"] > 0 and len(summary["records"]) == 0:
        run_verification_engine(db, clean_wallet)
        summary = get_verification_summary(db, clean_wallet)

    return summary

@router.post("/verify-all", response_model=VerificationSummaryResponse)
def verify_all_records(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Manually marks all records as VERIFIED for this wallet (requires x402 payment)."""
    clean_wallet = validate_wallet(wallet_address)
    enforce_x402_verification_payment(clean_wallet, db)

    records = db.query(VerificationRecord).filter(VerificationRecord.wallet_address == clean_wallet).all()
    for r in records:
        r.status = "VERIFIED"
        r.confidence_score = 100.0
        r.reason = "Manually verified by user"
    
    receipts = db.query(Receipt).filter(Receipt.wallet_address == clean_wallet).all()
    for r in receipts:
        r.status = "verified"

    db.commit()
    return get_verification_summary(db, clean_wallet)

@router.post("/verify-selected", response_model=VerificationSummaryResponse)
def verify_selected_records(
    receipt_ids: List[str],
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Manually marks selected receipt records as VERIFIED (requires x402 payment)."""
    clean_wallet = validate_wallet(wallet_address)
    enforce_x402_verification_payment(clean_wallet, db)

    records = db.query(VerificationRecord).filter(
        VerificationRecord.wallet_address == clean_wallet,
        VerificationRecord.receipt_id.in_(receipt_ids)
    ).all()

    for r in records:
        r.status = "VERIFIED"
        r.confidence_score = 100.0
        r.reason = "Manually verified by user"

    receipts = db.query(Receipt).filter(
        Receipt.wallet_address == clean_wallet,
        Receipt.id.in_(receipt_ids)
    ).all()
    for r in receipts:
        r.status = "verified"

    db.commit()
    return get_verification_summary(db, clean_wallet)

@router.get("/export")
def export_verification_report(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Exports CSV verification report for audit download."""
    clean_wallet = validate_wallet(wallet_address)
    summary = get_verification_summary(db, clean_wallet)
    records = summary["records"]

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Receipt ID", "Merchant", "Amount", "Receipt Date", 
        "Matched Description", "Matched Amount", "Matched Date", 
        "Confidence Score", "Status", "Reason"
    ])

    for r in records:
        writer.writerow([
            r.receipt_id, r.receipt_merchant, f"${r.receipt_amount:.2f}", r.receipt_date,
            r.matched_description or "N/A", f"${r.matched_amount:.2f}" if r.matched_amount else "N/A", r.matched_date or "N/A",
            f"{r.confidence_score}%", r.status, r.reason
        ])

    csv_data = output.getvalue()
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=taxtrail_verification_report_{clean_wallet[:6]}.csv"}
    )
