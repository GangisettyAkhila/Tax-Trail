import os
import base64
import json
import logging
from fastapi import Header, HTTPException, Request
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import httpx
from database import save_x402_payment

APP_MODE = os.environ.get("APP_MODE", "MOCK").upper()

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

# Default merchant address if not set in .env
MERCHANT_AVM_ADDRESS = os.getenv("MERCHANT_AVM_ADDRESS") or os.getenv("DEPLOYER_ADDRESS") or "CWNF5A5BZASEGZEMPAXZCJVFK3TRWUVFS4BZUHRJ3XLGM234W45WBZFJSI"
FACILITATOR_URL = os.getenv("FACILITATOR_URL") or "http://localhost:4022"
ALGORAND_TESTNET_CAIP2 = "algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDexi9/cOUJOiI="
USDC_TESTNET_ASA_ID = "10458941"

async def require_x402_payment(
    request: Request,
    payment_signature: str = Header(None, alias="PAYMENT-SIGNATURE")
):
    endpoint_path = request.url.path
    
    # Map endpoints to service pricing in USDC
    prices = {
        "/api/receipt/verify": "0.001",
        "/api/receipt/proof": "0.001",
        "/api/transaction/reconcile": "0.001",
        "/api/report/generate": "0.001"
    }
    price = prices.get(endpoint_path, "0.001")
    
    # 1. Challenge client if PAYMENT-SIGNATURE is missing
    if not payment_signature:
        logger.info(f"Payment required for {endpoint_path}. Challenging client.")
        requirements = {
            "x402Version": 2,
            "resource": {
                "url": str(request.url),
                "description": f"TaxTrail verification service: {endpoint_path}"
            },
            "accepts": [
                {
                    "scheme": "exact",
                    "network": ALGORAND_TESTNET_CAIP2,
                    "asset": USDC_TESTNET_ASA_ID,
                    "amount": str(int(float(price) * 10**6)), # in microUSDC
                    "payTo": MERCHANT_AVM_ADDRESS,
                    "maxTimeoutSeconds": 300,
                    "extra": {}
                }
            ]
        }
        encoded_requirements = base64.b64encode(json.dumps(requirements).encode("utf-8")).decode("utf-8")
        
        raise HTTPException(
            status_code=402,
            detail={
                "error": "Payment Required", 
                "price": f"{price} USDC",
                "payment_required_header": encoded_requirements
            },
            headers={
                "PAYMENT-REQUIRED": encoded_requirements,
                "Access-Control-Expose-Headers": "PAYMENT-REQUIRED"
            }
        )
        
    # 2. Decode and verify payment signature
    try:
        payment_payload = json.loads(base64.b64decode(payment_signature).decode("utf-8"))
    except Exception as e:
        logger.error(f"Failed to decode payment signature: {e}")
        raise HTTPException(status_code=400, detail="Invalid PAYMENT-SIGNATURE header encoding")
        
    payment_requirements = {
        "scheme": "exact",
        "network": ALGORAND_TESTNET_CAIP2,
        "asset": USDC_TESTNET_ASA_ID,
        "amount": str(int(float(price) * 10**6)),
        "payTo": MERCHANT_AVM_ADDRESS,
        "maxTimeoutSeconds": 300,
        "extra": {}
    }
    
    # 3. Call local Facilitator
    using_mock_adapter = False
    async with httpx.AsyncClient() as client:
        # Verify
        try:
            logger.info(f"Verifying payment payload with facilitator at {FACILITATOR_URL}...")
            logger.debug(f"Payment Payload: {json.dumps(payment_payload)}")
            logger.debug(f"Payment Requirements: {json.dumps(payment_requirements)}")
            verify_resp = await client.post(
                f"{FACILITATOR_URL}/verify",
                json={
                    "paymentPayload": payment_payload,
                    "paymentRequirements": payment_requirements
                },
                timeout=2.0
            )
            if verify_resp.status_code != 200:
                logger.error(f"Facilitator verification returned {verify_resp.status_code}: {verify_resp.text}")
                raise HTTPException(status_code=402, detail=f"Facilitator verification failed: {verify_resp.text}")
            
            verify_data = verify_resp.json()
            logger.info(f"Facilitator verify response: {verify_data}")
            if not verify_data.get("isValid"):
                invalid_reason = verify_data.get("invalidMessage") or verify_data.get("invalidReason") or "Unknown reason"
                logger.error(f"Facilitator declared payload invalid: {invalid_reason}")
                raise HTTPException(status_code=402, detail=f"Payment signature invalid: {invalid_reason}")
                
        except httpx.RequestError as e:
            if APP_MODE == "MOCK":
                logger.warning(f"Failed to reach Facilitator at {FACILITATOR_URL} for verify: {e}. Using mock fallback adapter.")
                using_mock_adapter = True
                logger.info("MOCK ADAPTER: Simulating successful payment verification.")
            else:
                logger.error(f"Failed to reach Facilitator at {FACILITATOR_URL} for verify in REAL mode: {e}")
                raise HTTPException(status_code=503, detail="Facilitator unavailable in REAL mode. Please run the facilitator.")
            verify_data = {"isValid": True}
            
        # Settle
        try:
            if using_mock_adapter:
                raise httpx.RequestError("Mock adapter active")
                
            logger.info(f"Settling payment payload with facilitator at {FACILITATOR_URL}...")
            settle_resp = await client.post(
                f"{FACILITATOR_URL}/settle",
                json={
                    "paymentPayload": payment_payload,
                    "paymentRequirements": payment_requirements
                },
                timeout=5.0
            )
            if settle_resp.status_code != 200:
                logger.error(f"Facilitator settlement returned {settle_resp.status_code}: {settle_resp.text}")
                raise HTTPException(status_code=402, detail=f"Facilitator settlement failed: {settle_resp.text}")
            
            settle_data = settle_resp.json()
            logger.info(f"Facilitator settle response: {settle_data}")
            if not settle_data.get("success"):
                err_msg = settle_data.get("errorMessage") or settle_data.get("errorReason") or "Unknown error"
                logger.error(f"Facilitator declared settlement failed: {err_msg}")
                raise HTTPException(status_code=402, detail=f"Payment settlement failed: {err_msg}")
                
        except httpx.RequestError as e:
            if not using_mock_adapter:
                if APP_MODE == "MOCK":
                    logger.warning(f"Failed to reach Facilitator at {FACILITATOR_URL} for settle: {e}. Using mock fallback adapter.")
                    using_mock_adapter = True
                else:
                    logger.error(f"Failed to reach Facilitator at {FACILITATOR_URL} for settle in REAL mode: {e}")
                    raise HTTPException(status_code=503, detail="Facilitator unavailable in REAL mode. Please run the facilitator.")
            
        if using_mock_adapter:
            logger.info("MOCK ADAPTER: Simulating successful payment settlement.")
            # Extract txid from payment payload if possible
            mock_txid = "MOCK_TX_" + str(os.urandom(4).hex()).upper()
            try:
                if payment_payload.get("payload", {}).get("isMock"):
                    mock_txid = "MOCK_TX_SIMULATED"
            except:
                pass
                
            settle_data = {
                "success": True,
                "transaction": mock_txid,
                "payer": "MOCK_PAYER_ADDRESS",
                "network": ALGORAND_TESTNET_CAIP2
            }
            
    # Save settled payment details to SQLite DB
    txid = settle_data.get("transaction")
    payer = settle_data.get("payer", "unknown")
    logger.info(f"Payment settled successfully. Tx ID: {txid}")
    
    save_x402_payment(
        endpoint=endpoint_path,
        price=float(price),
        txid=txid,
        payer=payer,
        status="SETTLED"
    )
    
    # 4. Construct and attach PAYMENT-RESPONSE header
    settlement_response = {
        "success": True,
        "transaction": txid,
        "network": settle_data.get("network", ALGORAND_TESTNET_CAIP2),
        "payer": payer
    }
    encoded_response = base64.b64encode(json.dumps(settlement_response).encode("utf-8")).decode("utf-8")
    
    # Save the response header and payment details in request state for downstream handlers
    request.state.payment_response_header = encoded_response
    request.state.payment_txid = txid
    request.state.payer = payer
    
    return True
