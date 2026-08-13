from datetime import datetime, timedelta
from typing import Dict, Any, List
from database import (
    get_db_connection,
    update_receipt_status,
    update_transaction_status,
    clear_reconciliation_states
)

def parse_date(date_str: str) -> datetime:
    try:
        return datetime.strptime(date_str.split("T")[0], "%Y-%m-%d")
    except ValueError:
        return datetime.now()

def run_reconciliation() -> Dict[str, int]:
    # Reset states to UNMATCHED before running
    clear_reconciliation_states()
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Fetch all receipts
    cursor.execute("SELECT * FROM receipts")
    receipts = [dict(row) for row in cursor.fetchall()]
    
    # Fetch all transactions
    cursor.execute("SELECT * FROM transactions")
    transactions = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    matched_count = 0
    mismatch_count = 0
    
    # Keep track of matched ids to prevent double matching
    matched_receipt_ids = set()
    matched_transaction_ids = set()
    
    # Helper to check if merchant names are similar
    def merchant_matches(r_name: str, t_name: str) -> bool:
        r_clean = r_name.lower().strip()
        t_clean = t_name.lower().strip()
        return r_clean in t_clean or t_clean in r_clean
        
    # Phase 1: Perfect matches (amount, merchant, date window)
    for receipt in receipts:
        r_id = receipt["id"]
        r_amount = receipt["amount"]
        r_date = parse_date(receipt["date"])
        r_merchant = receipt["merchant"]
        
        # Look for matching transaction
        for tx in transactions:
            tx_id = tx["id"]
            if tx_id in matched_transaction_ids:
                continue
                
            tx_amount = tx["amount"]
            tx_date = parse_date(tx["date"])
            tx_merchant = tx["merchant"]
            
            # Exact amount, merchant name match, and transaction date is within 3 days after receipt date
            date_diff = (tx_date - r_date).days
            if (
                abs(r_amount - tx_amount) < 0.01 and 
                merchant_matches(r_merchant, tx_merchant) and 
                (0 <= date_diff <= 3 or abs(date_diff) <= 1) # Allow slight date deviations (e.g. credit card post delayed, timezone)
            ):
                update_receipt_status(r_id, "MATCHED")
                update_transaction_status(tx_id, "MATCHED", r_id)
                matched_receipt_ids.add(r_id)
                matched_transaction_ids.add(tx_id)
                matched_count += 1
                break
                
    # Phase 2: Mismatches (merchant and date window match, but amount differs)
    for receipt in receipts:
        r_id = receipt["id"]
        if r_id in matched_receipt_ids:
            continue
            
        r_date = parse_date(receipt["date"])
        r_merchant = receipt["merchant"]
        
        for tx in transactions:
            tx_id = tx["id"]
            if tx_id in matched_transaction_ids:
                continue
                
            tx_date = parse_date(tx["date"])
            tx_merchant = tx["merchant"]
            
            date_diff = (tx_date - r_date).days
            if (
                merchant_matches(r_merchant, tx_merchant) and 
                (0 <= date_diff <= 3 or abs(date_diff) <= 1)
            ):
                # Mark both as MISMATCH
                update_receipt_status(r_id, "MISMATCH")
                update_transaction_status(tx_id, "MISMATCH", r_id)
                matched_receipt_ids.add(r_id)
                matched_transaction_ids.add(tx_id)
                mismatch_count += 1
                break
                
    # Phase 3: Mark remaining unmatched records
    # Receipts with no matches -> UNMATCHED TRANSACTION status
    unmatched_receipt_count = 0
    for receipt in receipts:
        r_id = receipt["id"]
        if r_id not in matched_receipt_ids:
            update_receipt_status(r_id, "UNMATCHED TRANSACTION")
            unmatched_receipt_count += 1
            
    # Transactions with no matches -> MISSING RECEIPT status
    missing_receipt_count = 0
    for tx in transactions:
        tx_id = tx["id"]
        if tx_id not in matched_transaction_ids:
            update_transaction_status(tx_id, "MISSING RECEIPT")
            missing_receipt_count += 1
            
    return {
        "reconciled_count": len(receipts) + len(transactions),
        "matched_count": matched_count,
        "mismatch_count": mismatch_count,
        "unmatched_transaction_count": unmatched_receipt_count,
        "missing_receipt_count": missing_receipt_count
    }
