import logging
from database.session import SessionLocal
from database.init_db import init_db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed")

def seed_data():
    """Seed script placeholder for initial database population."""
    logger.info("Initializing database for seed process...")
    init_db()
    
    db = SessionLocal()
    try:
        logger.info("Database structure verified. No seed business data inserted (Foundation Only).")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
