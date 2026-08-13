from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from typing import Optional

from database.session import get_db
from models.proof import Proof
from schemas.proof import GenerateProofRequest, ProofResponse, ProofSummaryResponse
from services.proof_service import (
    create_blockchain_proof,
    get_proofs_summary,
    generate_proof_pdf
)

router = APIRouter(prefix="/proofs", tags=["Module 4: Blockchain Proofs"])

@router.post("/generate", response_model=ProofResponse)
def generate_proof(
    request: GenerateProofRequest,
    db: Session = Depends(get_db)
):
    """Collects verified receipts, normalizes canonical JSON, generates SHA-256 hash, and posts proof to Algorand TestNet."""
    clean_wallet = request.wallet_address.strip()
    if not clean_wallet:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Wallet address required")

    try:
        proof = create_blockchain_proof(db, clean_wallet, request.tx_id)
        return proof
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Proof generation failed: {str(e)}")

@router.get("/summary", response_model=ProofSummaryResponse)
def get_summary(
    wallet_address: str = Query(..., description="Algorand wallet address"),
    db: Session = Depends(get_db)
):
    """Fetches persistent proof records and summary dashboard stats for wallet."""
    clean_wallet = wallet_address.strip()
    if not clean_wallet:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Wallet address required")

    return get_proofs_summary(db, clean_wallet)

@router.get("/{proof_id}", response_model=ProofResponse)
def get_proof_by_id(
    proof_id: str,
    db: Session = Depends(get_db)
):
    """Fetches single proof record by ID."""
    proof = db.query(Proof).filter(Proof.id == proof_id).first()
    if not proof:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Proof record not found")
    return proof

@router.get("/{proof_id}/export")
def export_proof_pdf_route(
    proof_id: str,
    db: Session = Depends(get_db)
):
    """Generates and downloads PDF audit report for proof."""
    proof = db.query(Proof).filter(Proof.id == proof_id).first()
    if not proof:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Proof record not found")

    pdf_bytes = generate_proof_pdf(proof)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=TaxTrail_Blockchain_Proof_{proof.id}.pdf"
        }
    )
