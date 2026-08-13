/**
 * Payment Service
 * Handles payment request creation, verification against pricing rules, and x402 metadata generation.
 */

const crypto = require('crypto');
const paymentConfig = require('../config/payment.config');
const algorandService = require('./algorand.service');

class PaymentService {
  constructor() {
    // In-memory store for verified transaction IDs to prevent double-spending / replay attacks
    this.processedTxns = new Set();
  }

  /**
   * Retrieves pricing rule configuration for a specific protected action key
   */
  getPricingForAction(actionKey) {
    const pricing = paymentConfig.pricing[actionKey];
    if (!pricing) {
      throw new Error(`Invalid action key: ${actionKey}`);
    }
    return pricing;
  }

  /**
   * Generates payment metadata requirement for an unpaid request
   */
  createPaymentRequirement(actionKey) {
    const pricing = this.getPricingForAction(actionKey);
    const paymentId = `pay_${crypto.randomBytes(8).toString('hex')}`;
    const challenge = crypto.randomBytes(16).toString('hex');

    return {
      actionKey,
      actionName: pricing.action,
      algoAmount: pricing.algoAmount,
      microAlgoAmount: pricing.microAlgoAmount,
      merchantWallet: paymentConfig.merchantWallet,
      network: paymentConfig.network,
      paymentId,
      challenge,
      description: pricing.description,
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Verifies if a given payment transaction satisfies the action's cost requirement
   */
  async verifyPaymentForAction(actionKey, txId) {
    const pricing = this.getPricingForAction(actionKey);

    if (!txId) {
      return {
        paid: false,
        reason: 'Missing transaction ID (X-Payment-TxID header)'
      };
    }

    // Prevent transaction replay attacks
    if (this.processedTxns.has(txId)) {
      return {
        paid: false,
        reason: 'Transaction ID has already been redeemed for an x402 action'
      };
    }

    // Verify transaction on Algorand network
    const verification = await algorandService.verifyPaymentTx(
      txId,
      pricing.microAlgoAmount,
      paymentConfig.merchantWallet
    );

    if (verification.verified) {
      // Mark transaction as processed
      this.processedTxns.add(txId);
      return {
        paid: true,
        actionKey,
        txId,
        verificationDetails: verification
      };
    }

    return {
      paid: false,
      reason: verification.reason || 'Payment verification failed'
    };
  }
}

module.exports = new PaymentService();
