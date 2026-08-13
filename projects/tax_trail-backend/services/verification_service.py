import re
import uuid
import logging
from typing import List, Dict, Any, Tuple, Optional
from datetime import datetime
from sqlalchemy.orm import Session

from models.receipt import Receipt
from models.statement import Statement
from models.statement_transaction import StatementTransaction
from models.verification_record import VerificationRecord
from x402.services.payment_service import calculate_dataset_hash, check_verification_access

logger = logging.getLogger(__name__)

def normalize_text(text: str) -> str:
    if not text:
        return ""
    cleaned = re.sub(r'[^a-z0-9\s]', '', text.lower())
    return " ".join(cleaned.split())

def calculate_merchant_similarity(merchant: str, tx_desc: str) -> float:
    m_clean = normalize_text(merchant)
    t_clean = normalize_text(tx_desc)

    if not m_clean or not t_clean:
        return 0.0

    if m_clean == t_clean:
        return 100.0

    if m_clean in t_clean or t_clean in m_clean:
        return 100.0

    m_tokens = set(m_clean.split())
    t_tokens = set(t_clean.split())

    intersection = m_tokens.intersection(t_tokens)
    union = m_tokens.union(t_tokens)

    if not union:
        return 0.0

    overlap_ratio = len(intersection) / len(union)
    if overlap_ratio >= 0.5:
        return round(overlap_ratio * 100.0, 1)
    
    if intersection:
        return 75.0

    return 0.0

def parse_date(date_str: str) -> Optional[datetime]:
    formats = ["%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y", "%Y/%m/%d", "%d-%m-%Y"]
    clean_str = date_str.strip().split("T")[0]
    for fmt in formats:
        try:
            return datetime.strptime(clean_str, fmt)
        except ValueError:
            pass
    return None

def calculate_date_similarity(receipt_date_str: str, tx_date_str: str) -> Tuple[float, int]:
    if receipt_date_str.strip() == tx_date_str.strip():
        return 100.0, 0

    d1 = parse_date(receipt_date_str)
    d2 = parse_date(tx_date_str)

    if not d1 or not d2:
        return 0.0, 999

    diff_days = abs((d1 - d2).days)
    if diff_days == 0:
        return 100.0, 0
    elif diff_days <= 3:
        return 80.0, diff_days
    else:
        return 0.0, diff_days

def calculate_amount_similarity(r_amount: float, tx_amount: float) -> float:
    diff = abs(r_amount - tx_amount)
    if diff < 0.01:
        return 100.0
    elif diff <= 1.0:
        return 80.0
    return 0.0

def run_verification_engine(db: Session, wallet_address: str) -> List[VerificationRecord]:
    receipts = db.query(Receipt).filter(Receipt.wallet_address == wallet_address).all()
    all_txs = db.query(StatementTransaction).join(Statement).filter(Statement.wallet_address == wallet_address).all()

    db.query(VerificationRecord).filter(VerificationRecord.wallet_address == wallet_address).delete()
    db.commit()

    for tx in all_txs:
        tx.verification_status = "UNMATCHED"
    db.commit()

    used_tx_ids = set()
    results = []

    for r in receipts:
        best_tx = None
        best_merchant_score = 0.0
        best_amount_score = 0.0
        best_date_score = 0.0
        best_confidence = -1.0
        best_status = "UNVERIFIED"
        best_reason = "No matching bank statement transaction found"

        for tx in all_txs:
            if tx.id in used_tx_ids:
                continue

            m_score = calculate_merchant_similarity(r.merchant_name, tx.description)
            a_score = calculate_amount_similarity(r.amount, tx.amount)
            d_score, day_diff = calculate_date_similarity(r.purchase_date, tx.transaction_date)

            conf = (0.5 * m_score) + (0.3 * a_score) + (0.2 * d_score)

            if a_score == 100.0 and m_score >= 80.0 and d_score == 100.0:
                if conf > best_confidence:
                    best_confidence = 100.0
                    best_merchant_score = m_score
                    best_amount_score = a_score
                    best_date_score = d_score
                    best_status = "VERIFIED"
                    best_reason = "Exact match: Merchant, amount, and date match perfectly"
                    best_tx = tx
            
            elif a_score == 100.0 and (d_score >= 80.0 or m_score >= 60.0):
                if conf > best_confidence:
                    best_confidence = round(conf, 1)
                    best_merchant_score = m_score
                    best_amount_score = a_score
                    best_date_score = d_score
                    best_status = "REVIEW_REQUIRED" if (d_score < 100.0 or m_score < 100.0) else "VERIFIED"
                    best_reason = f"Partial match: Amount matches, date diff {day_diff} day(s), merchant match {m_score}%"
                    best_tx = tx

            elif conf >= 70.0 and conf > best_confidence:
                best_confidence = round(conf, 1)
                best_merchant_score = m_score
                best_amount_score = a_score
                best_date_score = d_score
                best_status = "REVIEW_REQUIRED"
                best_reason = f"Review required: Confidence {best_confidence}%"
                best_tx = tx

        if best_tx and best_status in ("VERIFIED", "REVIEW_REQUIRED"):
            used_tx_ids.add(best_tx.id)
            best_tx.verification_status = "MATCHED" if best_status == "REVIEW_REQUIRED" else "VERIFIED"

        r.status = "verified" if best_status == "VERIFIED" else ("review_required" if best_status == "REVIEW_REQUIRED" else "unverified")

        rec = VerificationRecord(
            id=str(uuid.uuid4()),
            wallet_address=wallet_address,
            receipt_id=r.id,
            statement_id=best_tx.statement_id if best_tx else None,
            transaction_id=best_tx.id if best_tx else None,
            receipt_merchant=r.merchant_name,
            receipt_amount=r.amount,
            receipt_date=r.purchase_date,
            matched_description=best_tx.description if best_tx else None,
            matched_amount=best_tx.amount if best_tx else None,
            matched_date=best_tx.transaction_date if best_tx else None,
            merchant_match_score=best_merchant_score,
            amount_match_score=best_amount_score,
            date_match_score=best_date_score,
            confidence_score=max(0.0, best_confidence),
            status=best_status,
            reason=best_reason
        )
        db.add(rec)
        results.append(rec)

    db.commit()
    return results

def get_verification_summary(db: Session, wallet_address: str) -> Dict[str, Any]:
    records = db.query(VerificationRecord).filter(VerificationRecord.wallet_address == wallet_address).all()
    
    total_receipts = db.query(Receipt).filter(Receipt.wallet_address == wallet_address).count()
    all_txs = db.query(StatementTransaction).join(Statement).filter(Statement.wallet_address == wallet_address).all()
    total_transactions = len(all_txs)

    verified_count = sum(1 for r in records if r.status == "VERIFIED")
    review_required_count = sum(1 for r in records if r.status == "REVIEW_REQUIRED")
    unverified_count = total_receipts - (verified_count + review_required_count)

    unmatched_txs = [tx for tx in all_txs if tx.verification_status == "UNMATCHED"]
    unverified_bank_txs_count = len(unmatched_txs)

    total_evaluation_items = total_receipts + unverified_bank_txs_count
    match_pct = round((verified_count / total_evaluation_items * 100.0), 1) if total_evaluation_items > 0 else 0.0

    # Retrieve payment record if available
    d_hash = calculate_dataset_hash(db, wallet_address)
    payment_rec = check_verification_access(db, wallet_address, d_hash)

    payment_details = None
    if payment_rec:
        payment_details = {
            "payment_id": payment_rec.id,
            "wallet_address": payment_rec.wallet_address,
            "dataset_hash": payment_rec.dataset_hash,
            "tx_id": payment_rec.tx_id,
            "amount_paid_algo": payment_rec.amount_paid_algo,
            "timestamp": payment_rec.timestamp.isoformat()
        }

    return {
        "total_receipts": total_receipts,
        "total_transactions": total_transactions,
        "verified_count": verified_count,
        "review_required_count": review_required_count,
        "unverified_count": max(0, unverified_count),
        "unverified_bank_transactions_count": unverified_bank_txs_count,
        "match_percentage": match_pct,
        "records": records,
        "unmatched_bank_transactions": unmatched_txs,
        "payment_details": payment_details
    }
