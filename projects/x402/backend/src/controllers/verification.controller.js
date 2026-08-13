/**
 * Verification Controller
 * Endpoint handlers for TaxTrail verification and proof actions.
 */

const verificationService = require('../services/verification.service');
const { sendSuccess, sendError } = require('../utils/response.util');

class VerificationController {
  /**
   * GET /health
   * Health check endpoint
   */
  async health(req, res) {
    return sendSuccess(res, {
      service: 'TaxTrail x402 Payment Service',
      status: 'UP',
      timestamp: new Date().toISOString(),
      x402Enforced: req.x402Payment ? req.x402Payment.enabled !== false : true
    }, 'x402 Service Health Check OK');
  }

  /**
   * POST /verify/single
   * Verify single receipt action
   */
  async verifySingle(req, res) {
    try {
      const result = await verificationService.verifySingleReceipt(req.body);
      return sendSuccess(res, {
        payment: req.x402Payment || null,
        verification: result
      }, 'Single receipt verification executed successfully.');
    } catch (error) {
      return sendError(res, 'Failed to verify single receipt.', 500, error.message);
    }
  }

  /**
   * POST /verify/batch
   * Verify selected receipts (batch) action
   */
  async verifyBatch(req, res) {
    try {
      const result = await verificationService.verifyBatchReceipts(req.body);
      return sendSuccess(res, {
        payment: req.x402Payment || null,
        verification: result
      }, 'Batch receipts verification executed successfully.');
    } catch (error) {
      return sendError(res, 'Failed to verify batch receipts.', 500, error.message);
    }
  }

  /**
   * POST /verify/all
   * Verify all receipts action
   */
  async verifyAll(req, res) {
    try {
      const result = await verificationService.verifyAllReceipts(req.body);
      return sendSuccess(res, {
        payment: req.x402Payment || null,
        verification: result
      }, 'All receipts verification executed successfully.');
    } catch (error) {
      return sendError(res, 'Failed to verify all receipts.', 500, error.message);
    }
  }

  /**
   * POST /verify/rerun
   * Re-run verification action
   */
  async verifyRerun(req, res) {
    try {
      const result = await verificationService.rerunVerification(req.body);
      return sendSuccess(res, {
        payment: req.x402Payment || null,
        verification: result
      }, 'Re-run verification executed successfully.');
    } catch (error) {
      return sendError(res, 'Failed to re-run verification.', 500, error.message);
    }
  }

  /**
   * POST /proof/generate
   * Generate blockchain proof action
   */
  async generateProof(req, res) {
    try {
      const result = await verificationService.generateProof(req.body);
      return sendSuccess(res, {
        payment: req.x402Payment || null,
        proof: result
      }, 'Blockchain proof generated successfully.');
    } catch (error) {
      return sendError(res, 'Failed to generate blockchain proof.', 500, error.message);
    }
  }
}

module.exports = new VerificationController();
