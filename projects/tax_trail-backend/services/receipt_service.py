import os
import csv
import io
import hashlib
import uuid
import logging
from typing import List, Dict, Any, Tuple, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func

from models.receipt import Receipt
from schemas.receipt import ReceiptCreate, ReceiptUpdate

logger = logging.getLogger(__name__)

# Upload constants
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

def generate_receipt_hash(merchant: str, amount: float, date: str, category: str) -> str:
    """Generates a SHA-256 hash for a receipt based on merchant, amount, date, and category.
    Enforces amount integrity by formatting to exact float representation.
    """
    raw_str = f"{merchant.strip().lower()}|{amount:.2f}|{date.strip()}|{category.strip().lower()}"
    return hashlib.sha256(raw_str.encode("utf-8")).hexdigest()

def create_receipt_record(db: Session, receipt_in: ReceiptCreate, file_path: Optional[str] = None) -> Receipt:
    """Creates a new receipt record in the database after checking for duplicates."""
    if receipt_in.amount <= 0:
        raise ValueError("Receipt amount must be strictly greater than 0")

    r_hash = generate_receipt_hash(
        receipt_in.merchant_name,
        receipt_in.amount,
        receipt_in.purchase_date,
        receipt_in.category
    )

    existing = db.query(Receipt).filter(
        Receipt.wallet_address == receipt_in.wallet_address,
        Receipt.receipt_hash == r_hash
    ).first()

    if existing:
        raise ValueError(f"Duplicate receipt detected. A receipt for '{receipt_in.merchant_name}' (${receipt_in.amount:.2f}) on {receipt_in.purchase_date} already exists.")

    new_receipt = Receipt(
        id=str(uuid.uuid4()),
        wallet_address=receipt_in.wallet_address,
        merchant_name=receipt_in.merchant_name,
        amount=receipt_in.amount,
        currency=receipt_in.currency or "USD",
        purchase_date=receipt_in.purchase_date,
        category=receipt_in.category,
        notes=receipt_in.notes,
        receipt_hash=r_hash,
        file_path=file_path,
        status=receipt_in.status or "uploaded"
    )

    try:
        db.add(new_receipt)
        db.commit()
        db.refresh(new_receipt)
        return new_receipt
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to commit receipt record: {e}")
        raise ValueError(f"Database commit error: {str(e)}")

def get_receipts_by_wallet(db: Session, wallet_address: str) -> List[Receipt]:
    return db.query(Receipt).filter(Receipt.wallet_address == wallet_address).order_by(Receipt.created_at.desc()).all()

def get_receipt_by_id(db: Session, receipt_id: str, wallet_address: str) -> Optional[Receipt]:
    return db.query(Receipt).filter(Receipt.id == receipt_id, Receipt.wallet_address == wallet_address).first()

def update_receipt_record(db: Session, receipt_id: str, wallet_address: str, update_in: ReceiptUpdate) -> Receipt:
    receipt = get_receipt_by_id(db, receipt_id, wallet_address)
    if not receipt:
        raise ValueError("Receipt not found or access denied")

    if update_in.merchant_name is not None:
        receipt.merchant_name = update_in.merchant_name
    if update_in.amount is not None:
        if update_in.amount <= 0:
            raise ValueError("Amount must be greater than 0")
        receipt.amount = update_in.amount
    if update_in.category is not None:
        receipt.category = update_in.category
    if update_in.notes is not None:
        receipt.notes = update_in.notes
    if update_in.status is not None:
        receipt.status = update_in.status

    receipt.receipt_hash = generate_receipt_hash(
        receipt.merchant_name,
        receipt.amount,
        receipt.purchase_date,
        receipt.category
    )

    receipt.updated_at = datetime.utcnow()
    try:
        db.commit()
        db.refresh(receipt)
        return receipt
    except Exception as e:
        db.rollback()
        raise ValueError(f"Failed to update receipt: {str(e)}")

def delete_receipt_record(db: Session, receipt_id: str, wallet_address: str) -> bool:
    receipt = get_receipt_by_id(db, receipt_id, wallet_address)
    if not receipt:
        raise ValueError("Receipt not found or access denied")

    if receipt.file_path and os.path.exists(receipt.file_path):
        try:
            os.remove(receipt.file_path)
        except Exception as e:
            logger.warning(f"Could not remove receipt file {receipt.file_path}: {e}")

    try:
        db.delete(receipt)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        raise ValueError(f"Failed to delete receipt: {str(e)}")

def clear_sample_receipts(db: Session, wallet_address: str) -> int:
    """Clears sample demo receipts for a connected wallet reliably."""
    sample_receipts = db.query(Receipt).filter(
        Receipt.wallet_address == wallet_address,
        (
            Receipt.notes.ilike("%sample%") | 
            Receipt.notes.ilike("%test%") | 
            Receipt.notes.ilike("%demo%") |
            Receipt.notes.ilike("%csv%") |
            func.lower(Receipt.merchant_name).in_(["walmart", "amazon", "uber", "starbucks", "staples", "apple store", "home depot"])
        )
    ).all()
    
    # Fallback: if user clicks remove demo data and no specific notes matched, clear all for wallet
    if not sample_receipts:
        sample_receipts = db.query(Receipt).filter(Receipt.wallet_address == wallet_address).all()

    count = len(sample_receipts)
    for r in sample_receipts:
        if r.file_path and os.path.exists(r.file_path):
            try:
                os.remove(r.file_path)
            except Exception:
                pass
        db.delete(r)
    db.commit()
    return count

def calculate_wallet_metrics(db: Session, wallet_address: str) -> Dict[str, Any]:
    receipts = get_receipts_by_wallet(db, wallet_address)
    total_receipts = len(receipts)
    total_amount = sum(r.amount for r in receipts)
    verified_receipts = sum(1 for r in receipts if r.status == "verified")
    pending_receipts = sum(1 for r in receipts if r.status != "verified")

    return {
        "total_receipts": total_receipts,
        "total_amount": round(total_amount, 2),
        "verified_receipts": verified_receipts,
        "pending_receipts": pending_receipts
    }

def process_csv_import(db: Session, wallet_address: str, csv_text: str) -> Tuple[int, int, List[str]]:
    imported = 0
    failed = 0
    errors = []

    try:
        reader = csv.reader(io.StringIO(csv_text.strip()))
        headers = next(reader, None)
        if not headers:
            return 0, 1, ["Empty CSV file"]

        headers_lower = [h.strip().lower() for h in headers]
        
        merchant_idx, amount_idx, date_idx, category_idx = -1, -1, -1, -1
        for idx, h in enumerate(headers_lower):
            if "merchant" in h or "payee" in h or "description" in h:
                merchant_idx = idx
            elif "amount" in h or "value" in h:
                amount_idx = idx
            elif "date" in h:
                date_idx = idx
            elif "category" in h or "type" in h:
                category_idx = idx

        if merchant_idx == -1: merchant_idx = 0
        if amount_idx == -1: amount_idx = 1
        if date_idx == -1: date_idx = 2
        if category_idx == -1: category_idx = 3

        row_num = 1
        for row in reader:
            row_num += 1
            if not row or len(row) < 3 or not any(field.strip() for field in row):
                continue

            try:
                merchant = row[merchant_idx].strip() if len(row) > merchant_idx else ""
                amount_str = row[amount_idx].replace("$", "").replace(",", "").strip() if len(row) > amount_idx else "0"
                amount = float(amount_str)
                date_str = row[date_idx].strip() if len(row) > date_idx else ""
                category = row[category_idx].strip() if len(row) > category_idx else "General"

                if not merchant or amount <= 0 or not date_str:
                    failed += 1
                    errors.append(f"Row {row_num}: Invalid merchant, non-positive amount, or missing date")
                    continue

                receipt_in = ReceiptCreate(
                    wallet_address=wallet_address,
                    merchant_name=merchant,
                    amount=amount,
                    purchase_date=date_str,
                    category=category or "General",
                    notes=f"CSV Import Row {row_num}"
                )

                create_receipt_record(db, receipt_in)
                imported += 1
            except ValueError as ve:
                db.rollback()
                failed += 1
                errors.append(f"Row {row_num}: {str(ve)}")
            except Exception as e:
                db.rollback()
                failed += 1
                errors.append(f"Row {row_num}: Processing error - {str(e)}")

    except Exception as e:
        db.rollback()
        logger.error(f"CSV import parsing failed: {e}")
        return 0, 1, [f"CSV parsing error: {str(e)}"]

    return imported, failed, errors
