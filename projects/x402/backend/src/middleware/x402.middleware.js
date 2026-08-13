/**
 * x402 Payment Middleware
 * Validates payment status via Algorand micro-payment transaction checks.
 * Returns HTTP 402 Payment Required challenge response if unpaid, or passes request if paid.
 */

const paymentConfig = require('../config/payment.config');
const paymentService = require('../services/payment.service');
const { sendPaymentRequired, sendError } = require('../utils/response.util');

/**
 * Factory function creating middleware for a specific protected action key
 * @param {string} actionKey - Key matching paymentConfig.pricing (e.g., 'verification_single')
 */
const requireX402Payment = (actionKey) => {
  return async (req, res, next) => {
    try {
      // Check if x402 payment enforcement is enabled
      if (!paymentConfig.enabled) {
        req.x402Payment = { enabled: false, bypassed: true };
        return next();
      }

      // Extract transaction ID from request headers
      // Accept X-Payment-TxID, x-payment-txid, or Authorization: Bearer <txid>
      let txId = req.headers['x-payment-txid'] || req.headers['X-Payment-TxID'];

      if (!txId && req.headers.authorization) {
        const parts = req.headers.authorization.split(' ');
        if (parts.length === 2 && (parts[0].toLowerCase() === 'bearer' || parts[0].toLowerCase() === 'x402')) {
          txId = parts[1];
        }
      }

      // If transaction ID is missing, issue HTTP 402 challenge
      if (!txId) {
        const requirement = paymentService.createPaymentRequirement(actionKey);
        return sendPaymentRequired(res, requirement);
      }

      // Verify transaction against required payment amount and merchant wallet
      const verification = await paymentService.verifyPaymentForAction(actionKey, txId);

      if (verification.paid) {
        // Payment verified! Attach metadata to request object and proceed to action handler
        req.x402Payment = {
          paid: true,
          txId,
          actionKey,
          verificationDetails: verification.verificationDetails
        };
        return next();
      } else {
        // Payment invalid or insufficient, re-issue HTTP 402 challenge with reason
        const requirement = paymentService.createPaymentRequirement(actionKey);
        requirement.reason = verification.reason;
        return sendPaymentRequired(res, requirement);
      }
    } catch (error) {
      return sendError(
        res,
        'An error occurred while validating x402 payment requirements.',
        500,
        error.message
      );
    }
  };
};

module.exports = requireX402Payment;
