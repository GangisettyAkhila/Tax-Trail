from fastapi import APIRouter
from api.health import router as health_router
from api.receipts import router as receipts_router
from api.statements import router as statements_router
from api.verification import router as verification_router
from api.proofs import router as proofs_router
from x402.routes.payment_routes import router as x402_router

api_router = APIRouter()

api_router.include_router(health_router)
api_router.include_router(receipts_router)
api_router.include_router(statements_router)
api_router.include_router(verification_router)
api_router.include_router(proofs_router)
api_router.include_router(x402_router)
