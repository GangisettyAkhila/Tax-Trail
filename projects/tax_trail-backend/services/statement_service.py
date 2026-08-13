import os
import csv
import io
import uuid
import logging
from typing import List, Dict, Any, Tuple, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func

from models.statement import Statement
from models.statement_transaction import StatementTransaction

logger = logging.getLogger(__name__)

ALLOWED_STATEMENT_EXTENSIONS = {".pdf", ".csv"}
MAX_STATEMENT_FILE_SIZE = 20 * 1024 * 1024  # 20 MB

def mask_account_number(account_num: str) -> str:
    """Masks account number keeping only last 4 digits visible, e.g. XXXX4321."""
    clean = account_num.strip().replace(" ", "").replace("-", "")
    if len(clean) <= 4:
        return f"XXXX{clean}"
    return f"XXXX{clean[-4:]}"

def create_pdf_statement(
    db: Session,
    wallet_address: str,
    bank_name: str,
    account_holder: str,
    account_number: str,
    statement_period: str,
    file_name: str,
    file_path: Optional[str] = None
) -> Statement:
    """Creates a PDF bank statement record in the database."""
    masked_acc = mask_account_number(account_number)

    # Prevent exact duplicate PDF statement import
    existing = db.query(Statement).filter(
        Statement.wallet_address == wallet_address,
        Statement.bank_name == bank_name,
        Statement.account_number_masked == masked_acc,
        Statement.statement_period == statement_period,
        Statement.file_name == file_name
    ).first()

    if existing:
        raise ValueError(f"Duplicate bank statement detected for '{bank_name}' ({statement_period}).")

    new_statement = Statement(
        id=str(uuid.uuid4()),
        wallet_address=wallet_address,
        bank_name=bank_name.strip(),
        account_holder=account_holder.strip(),
        account_number_masked=masked_acc,
        statement_period=statement_period.strip(),
        file_name=file_name,
        file_path=file_path,
        statement_type="PDF",
        total_transactions=0,
        status="UPLOADED"
    )

    try:
        db.add(new_statement)
        db.commit()
        db.refresh(new_statement)
        return new_statement
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to create PDF statement: {e}")
        raise ValueError(f"Database error: {str(e)}")

def process_csv_statement(
    db: Session,
    wallet_address: str,
    bank_name: str,
    account_holder: str,
    account_number: str,
    statement_period: str,
    file_name: str,
    csv_text: str,
    file_path: Optional[str] = None
) -> Tuple[Statement, int, int, List[str]]:
    """Imports CSV statement transactions (date,description,amount,type) and stores statement with transactions."""
    masked_acc = mask_account_number(account_number)

    # Check for duplicate statement
    existing = db.query(Statement).filter(
        Statement.wallet_address == wallet_address,
        Statement.bank_name == bank_name,
        Statement.account_number_masked == masked_acc,
        Statement.statement_period == statement_period,
        Statement.file_name == file_name
    ).first()

    if existing:
        raise ValueError(f"Duplicate statement file '{file_name}' already uploaded for {bank_name} ({statement_period}).")

    statement_id = str(uuid.uuid4())
    imported_txs = []
    failed = 0
    errors = []

    reader = csv.reader(io.StringIO(csv_text.strip()))
    headers = next(reader, None)
    if not headers:
        raise ValueError("Empty CSV file")

    headers_lower = [h.strip().lower() for h in headers]
    
    # Find column indices
    date_idx, desc_idx, amount_idx, type_idx = -1, -1, -1, -1
    for idx, h in enumerate(headers_lower):
        if "date" in h:
            date_idx = idx
        elif "desc" in h or "merchant" in h or "payee" in h or "narrative" in h:
            desc_idx = idx
        elif "amount" in h or "val" in h:
            amount_idx = idx
        elif "type" in h or "category" in h:
            type_idx = idx

    # Fallbacks if columns missing
    if date_idx == -1: date_idx = 0
    if desc_idx == -1: desc_idx = 1
    if amount_idx == -1: amount_idx = 2
    if type_idx == -1: type_idx = 3

    row_num = 1
    for row in reader:
        row_num += 1
        if not row or len(row) < 3 or not any(field.strip() for field in row):
            continue

        try:
            date_str = row[date_idx].strip() if len(row) > date_idx else ""
            description = row[desc_idx].strip() if len(row) > desc_idx else ""
            amount_str = row[amount_idx].replace("$", "").replace(",", "").strip() if len(row) > amount_idx else "0"
            tx_type = row[type_idx].strip().upper() if len(row) > type_idx else ""

            amount = float(amount_str)
            
            # Infer DEBIT vs CREDIT if not specified or negative
            if not tx_type:
                tx_type = "DEBIT" if amount < 0 else "CREDIT"
            elif "DEBIT" in tx_type or "DR" in tx_type or "EXPENSE" in tx_type:
                tx_type = "DEBIT"
            elif "CREDIT" in tx_type or "CR text" in tx_type or "INCOME" in tx_type:
                tx_type = "CREDIT"

            # Enforce positive stored amount magnitude with explicit DEBIT/CREDIT type
            abs_amount = abs(amount)

            if not date_str or not description or abs_amount <= 0:
                failed += 1
                errors.append(f"Row {row_num}: Invalid date, description, or zero amount")
                continue

            tx = StatementTransaction(
                id=str(uuid.uuid4()),
                statement_id=statement_id,
                transaction_date=date_str,
                description=description,
                amount=round(abs_amount, 2),
                transaction_type=tx_type,
                verification_status="UNMATCHED"
            )
            imported_txs.append(tx)
        except Exception as e:
            failed += 1
            errors.append(f"Row {row_num}: {str(e)}")

    if not imported_txs:
        raise ValueError("No valid transaction rows found in CSV file")

    new_statement = Statement(
        id=statement_id,
        wallet_address=wallet_address,
        bank_name=bank_name.strip(),
        account_holder=account_holder.strip(),
        account_number_masked=masked_acc,
        statement_period=statement_period.strip(),
        file_name=file_name,
        file_path=file_path,
        statement_type="CSV",
        total_transactions=len(imported_txs),
        status="PROCESSED"
    )

    try:
        db.add(new_statement)
        for tx in imported_txs:
            db.add(tx)
        db.commit()
        db.refresh(new_statement)
        return new_statement, len(imported_txs), failed, errors
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to commit CSV statement: {e}")
        raise ValueError(f"Database commit error: {str(e)}")

def get_statements_by_wallet(db: Session, wallet_address: str) -> List[Statement]:
    return db.query(Statement).filter(Statement.wallet_address == wallet_address).order_by(Statement.created_at.desc()).all()

def get_statement_by_id(db: Session, statement_id: str, wallet_address: str) -> Optional[Statement]:
    return db.query(Statement).filter(Statement.id == statement_id, Statement.wallet_address == wallet_address).first()

def delete_statement_record(db: Session, statement_id: str, wallet_address: str) -> bool:
    statement = get_statement_by_id(db, statement_id, wallet_address)
    if not statement:
        raise ValueError("Statement not found or access denied")

    if statement.file_path and os.path.exists(statement.file_path):
        try:
            os.remove(statement.file_path)
        except Exception as e:
            logger.warning(f"Could not remove statement file {statement.file_path}: {e}")

    try:
        db.delete(statement)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        raise ValueError(f"Failed to delete statement: {str(e)}")

def calculate_statement_metrics(db: Session, wallet_address: str) -> Dict[str, Any]:
    statements = get_statements_by_wallet(db, wallet_address)
    statements_uploaded = len(statements)

    all_txs = db.query(StatementTransaction).join(Statement).filter(Statement.wallet_address == wallet_address).all()
    total_transactions = len(all_txs)
    matched_transactions = sum(1 for tx in all_txs if tx.verification_status in ("MATCHED", "VERIFIED"))
    unmatched_transactions = total_transactions - matched_transactions

    return {
        "statements_uploaded": statements_uploaded,
        "total_transactions": total_transactions,
        "matched_transactions": matched_transactions,
        "unmatched_transactions": unmatched_transactions
    }

def clear_sample_statements(db: Session, wallet_address: str) -> int:
    """Clears all bank statements for a wallet."""
    statements = get_statements_by_wallet(db, wallet_address)
    count = len(statements)
    for s in statements:
        if s.file_path and os.path.exists(s.file_path):
            try:
                os.remove(s.file_path)
            except Exception:
                pass
        db.delete(s)
    db.commit()
    return count

def seed_sample_statements(db: Session, wallet_address: str) -> Statement:
    """Seeds a sample demo bank statement dataset for a wallet."""
    sample_csv = "date,description,amount,type\n2026-08-01,STARBUCKS,250.00,DEBIT\n2026-08-02,UBER RIDE,100.00,DEBIT\n2026-08-04,SALARY CREDIT,35000.00,CREDIT\n2026-08-05,WALMART SUPERCENTER,150.00,DEBIT"
    statement, imported, failed, errors = process_csv_statement(
        db=db,
        wallet_address=wallet_address,
        bank_name="Chase Bank Demo",
        account_holder="Demo Account",
        account_number="123456789",
        statement_period="August 2026",
        file_name="sample_chase_august_2026.csv",
        csv_text=sample_csv
    )
    return statement
