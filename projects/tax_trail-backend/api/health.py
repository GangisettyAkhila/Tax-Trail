from fastapi import APIRouter
from schemas.health import HealthResponse

router = APIRouter(tags=["Health"])

@router.get("/health", response_model=HealthResponse)
def get_health():
    """Health check endpoint to verify backend service status."""
    return HealthResponse(status="ok")
