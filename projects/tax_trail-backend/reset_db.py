import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "taxtrail.db")

if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

tables = [
    "receipts",
    "transactions",
    "proofs",
    "x402_payments"
]

print("Resetting database tables...")
try:
    for table in tables:
        cursor.execute(f"DELETE FROM {table}")
        print(f"Cleared {table}")
        
    conn.commit()
    print("Database reset successfully.")
except Exception as e:
    print(f"Error clearing database: {e}")
    conn.rollback()
finally:
    conn.close()
