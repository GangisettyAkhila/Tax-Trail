import hashlib

def calculate_receipt_hash(merchant: str, amount: float, date: str, category: str) -> str:
    """Calculates SHA-256 fingerprint hash for a receipt."""
    raw_str = f"{merchant.strip()}|{amount:.2f}|{date.strip()}|{category.strip()}"
    return hashlib.sha256(raw_str.encode("utf-8")).hexdigest()

def calculate_file_sha256(file_bytes: bytes) -> str:
    """Calculates SHA-256 hash for raw file bytes."""
    return hashlib.sha256(file_bytes).hexdigest()
