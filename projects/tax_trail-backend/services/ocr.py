import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

def extract_receipt_ocr_data(image_bytes: bytes) -> Dict[str, Any]:
    """OCR service placeholder for processing receipt document images."""
    logger.info("Processing receipt image bytes through OCR service...")
    return {
        "status": "success",
        "merchant": "Extracted Merchant",
        "amount": 0.0,
        "date": "2026-08-12",
        "confidence": 0.95
    }
