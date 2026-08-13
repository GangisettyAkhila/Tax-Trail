import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

class OCRService:
    """Placeholder service for Receipt OCR Extraction.
    Future implementation will integrate Tesseract / AWS Textract / Google Vision.
    """

    @staticmethod
    def extract_text(file_bytes: bytes, filename: str) -> Dict[str, Any]:
        """Placeholder method to extract structured text from image or PDF bytes."""
        logger.info(f"OCRService.extract_text called for file {filename} (Placeholder architecture)")
        return {
            "status": "pending_ocr_module",
            "extracted_merchant": None,
            "extracted_amount": None,
            "extracted_date": None,
            "extracted_category": None,
            "raw_text": ""
        }

    @staticmethod
    def process_pdf(pdf_bytes: bytes) -> Dict[str, Any]:
        """Placeholder method to parse PDF document layouts."""
        logger.info("OCRService.process_pdf called (Placeholder architecture)")
        return {
            "status": "pending_ocr_module",
            "page_count": 1,
            "raw_text": ""
        }
