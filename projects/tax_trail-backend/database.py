import sqlite3
import os
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "taxtrail.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create receipts table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS receipts (
        id TEXT PRIMARY KEY,
        merchant TEXT NOT NULL,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        category TEXT NOT NULL,
        fingerprint TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)
    
    # Create transactions table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        merchant TEXT NOT NULL,
        amount REAL NOT NULL,
        status TEXT NOT NULL,
        matched_receipt_id TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (matched_receipt_id) REFERENCES receipts (id)
    )
    """)
    
    # Create proofs table with full schema
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS proofs (
        id TEXT PRIMARY KEY,
        wallet_address TEXT NOT NULL,
        proof_hash TEXT NOT NULL,
        hash_algorithm TEXT NOT NULL DEFAULT 'SHA-256',
        tx_id TEXT NOT NULL UNIQUE,
        round_number INTEGER NOT NULL DEFAULT 0,
        network TEXT NOT NULL DEFAULT 'algorand-testnet',
        status TEXT NOT NULL DEFAULT 'confirmed',
        record_count INTEGER NOT NULL DEFAULT 0,
        canonical_payload TEXT,
        created_at TEXT NOT NULL
    )
    """)
    
    # Create x402_payments table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS x402_payments (
        id TEXT PRIMARY KEY,
        endpoint TEXT NOT NULL,
        price REAL NOT NULL,
        txid TEXT NOT NULL,
        verified_at TEXT NOT NULL
    )
    """)
    
    conn.commit()
    conn.close()

# Helper Functions

def add_receipt(merchant: str, amount: float, date: str, category: str, fingerprint: str) -> str:
    conn = get_db_connection()
    cursor = conn.cursor()
    receipt_id = f"rec_{uuid.uuid4().hex[:8]}"
    created_at = datetime.utcnow().isoformat()
    
    cursor.execute("""
    INSERT INTO receipts (id, merchant, amount, date, category, fingerprint, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'UNVERIFIED', ?)
    """, (receipt_id, merchant, amount, date, category, fingerprint, created_at))
    
    conn.commit()
    conn.close()
    return receipt_id

def get_all_receipts() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM receipts ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def add_transaction(date: str, merchant: str, amount: float) -> str:
    conn = get_db_connection()
    cursor = conn.cursor()
    tx_id = f"tx_{uuid.uuid4().hex[:8]}"
    created_at = datetime.utcnow().isoformat()
    
    cursor.execute("""
    INSERT INTO transactions (id, date, merchant, amount, status, created_at)
    VALUES (?, ?, ?, ?, 'UNMATCHED', ?)
    """, (tx_id, date, merchant, amount, created_at))
    
    conn.commit()
    conn.close()
    return tx_id

def get_all_transactions() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM transactions ORDER BY date DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def update_receipt_status(receipt_id: str, status: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE receipts SET status = ? WHERE id = ?", (status, receipt_id))
    conn.commit()
    conn.close()

def update_transaction_status(tx_id: str, status: str, matched_receipt_id: Optional[str] = None):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    UPDATE transactions 
    SET status = ?, matched_receipt_id = ? 
    WHERE id = ?
    """, (status, matched_receipt_id, tx_id))
    conn.commit()
    conn.close()

def add_proof(receipt_id: str, receipt_hash: str, algorand_txid: str) -> str:
    conn = get_db_connection()
    cursor = conn.cursor()
    proof_id = f"proof_{uuid.uuid4().hex[:8]}"
    created_at = datetime.utcnow().isoformat()
    
    cursor.execute("""
    INSERT INTO proofs (id, wallet_address, proof_hash, hash_algorithm, tx_id, round_number, network, status, record_count, canonical_payload, created_at)
    VALUES (?, '0xDEFAULT', ?, 'SHA-256', ?, 41258901, 'algorand-testnet', 'CONFIRMED', 1, '', ?)
    """, (proof_id, receipt_hash, algorand_txid, created_at))
    
    conn.commit()
    conn.close()
    return proof_id

def get_all_proofs() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM proofs ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def add_x402_payment(endpoint: str, price: float, txid: str) -> str:
    conn = get_db_connection()
    cursor = conn.cursor()
    payment_id = f"pay_{uuid.uuid4().hex[:8]}"
    verified_at = datetime.utcnow().isoformat()
    
    cursor.execute("""
    INSERT INTO x402_payments (id, endpoint, price, txid, verified_at)
    VALUES (?, ?, ?, ?, ?)
    """, (payment_id, endpoint, price, txid, verified_at))
    
    conn.commit()
    conn.close()
    return payment_id

def is_x402_payment_valid(txid: str) -> bool:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM x402_payments WHERE txid = ?", (txid,))
    row = cursor.fetchone()
    conn.close()
    return row is not None

def reset_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM transactions")
    cursor.execute("DELETE FROM receipts")
    cursor.execute("DELETE FROM proofs")
    cursor.execute("DELETE FROM x402_payments")
    conn.commit()
    conn.close()
