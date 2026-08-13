/**
 * Verification Routes
 * Route registration for TaxTrail x402 protected endpoints.
 */

const express = require('express');
const router = express.Router();
const verificationController = require('../controllers/verification.controller');
const requireX402Payment = require('../middleware/x402.middleware');

// Health Check Endpoint (Unprotected)
router.get('/health', verificationController.health.bind(verificationController));

// Protected Verification Endpoints using x402 middleware
router.post(
  '/verify/single',
  requireX402Payment('verification_single'),
  verificationController.verifySingle.bind(verificationController)
);

router.post(
  '/verify/batch',
  requireX402Payment('verification_batch'),
  verificationController.verifyBatch.bind(verificationController)
);

router.post(
  '/verify/all',
  requireX402Payment('verification_all'),
  verificationController.verifyAll.bind(verificationController)
);

router.post(
  '/verify/rerun',
  requireX402Payment('verification_rerun'),
  verificationController.verifyRerun.bind(verificationController)
);

// Protected Proof Generation Endpoint using x402 middleware
router.post(
  '/proof/generate',
  requireX402Payment('proof_generation'),
  verificationController.generateProof.bind(verificationController)
);

module.exports = router;
