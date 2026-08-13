import logging
from sqlalchemy import inspect, text
from database.session import engine
from models.base import Base
import models

logger = logging.getLogger(__name__)

def migrate_proofs_table_schema(inspector) -> None:
    """Checks the 'proofs' table schema and safely upgrades or recreates table if legacy schema is detected."""
    if not inspector.has_table("proofs"):
        return

    existing_columns = [c["name"] for c in inspector.get_columns("proofs")]
    logger.info(f"Existing 'proofs' table columns: {existing_columns}")

    # If legacy table with receipt_id NOT NULL constraint or missing wallet_address is present, recreate table
    if "receipt_id" in existing_columns or "wallet_address" not in existing_columns:
        logger.info("Detected legacy 'proofs' table schema. Dropping legacy table to recreate updated schema...")
        with engine.connect() as conn:
            conn.execute(text("DROP TABLE proofs"))
            conn.commit()
            logger.info("Legacy 'proofs' table dropped successfully.")
            return

    required_columns = {
        "wallet_address": "TEXT DEFAULT ''",
        "proof_hash": "TEXT DEFAULT ''",
        "hash_algorithm": "TEXT DEFAULT 'SHA-256'",
        "tx_id": "TEXT DEFAULT ''",
        "round_number": "INTEGER DEFAULT 0",
        "network": "TEXT DEFAULT 'algorand-testnet'",
        "status": "TEXT DEFAULT 'confirmed'",
        "record_count": "INTEGER DEFAULT 0",
        "canonical_payload": "TEXT DEFAULT ''",
        "created_at": "DATETIME DEFAULT CURRENT_TIMESTAMP"
    }

    missing = [col for col in required_columns if col not in existing_columns]

    if missing:
        logger.info(f"Detected missing columns in 'proofs' table: {missing}. Applying schema migration...")
        with engine.connect() as conn:
            for col in missing:
                col_def = required_columns[col]
                try:
                    alter_sql = text(f"ALTER TABLE proofs ADD COLUMN {col} {col_def}")
                    conn.execute(alter_sql)
                    conn.commit()
                    logger.info(f"Proofs table upgraded successfully. Added column: {col}")
                except Exception as e:
                    logger.warning(f"Could not alter column {col}: {e}")

def init_db() -> None:
    """Initializes database schema and automatically applies table migrations."""
    logger.info("Initializing database tables and running schema validations...")
    inspector = inspect(engine)

    # Legacy table schema checks
    if inspector.has_table("receipts"):
        columns = [c["name"] for c in inspector.get_columns("receipts")]
        if "wallet_address" not in columns:
            logger.info("Upgrading legacy database table 'receipts'...")
            with engine.connect() as conn:
                conn.execute(text("DROP TABLE receipts"))
                conn.commit()

    # Migrate or recreate proofs table schema
    migrate_proofs_table_schema(inspector)

    # Create all defined models in metadata
    Base.metadata.create_all(bind=engine)
    logger.info("Database initialization and schema validation complete.")
