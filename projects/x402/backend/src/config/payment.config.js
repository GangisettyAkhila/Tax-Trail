/**
 * Central Payment and Pricing Configuration for TaxTrail x402 Service.
 * Defines action prices in ALGO and converts to microAlgos (1 ALGO = 1,000,000 microAlgos).
 */

require('dotenv').config();

const PAYMENT_CONFIG = {
  enabled: process.env.X402_ENABLED !== 'false',
  network: process.env.ALGORAND_NETWORK || 'testnet',
  algodApi: process.env.ALGORAND_API || 'https://testnet-api.algonode.cloud',
  algodToken: process.env.ALGORAND_TOKEN || '',
  merchantWallet: process.env.MERCHANT_WALLET || '',
  
  // Pricing configuration in ALGO for TaxTrail protected actions
  pricing: {
    verification_single: {
      action: 'Verify Single Receipt',
      algoAmount: 0.05,
      microAlgoAmount: 50000,
      description: 'Fee for verifying a single receipt on TaxTrail'
    },
    verification_batch: {
      action: 'Verify Selected Receipts',
      algoAmount: 0.10,
      microAlgoAmount: 100000,
      description: 'Fee for verifying a batch of selected receipts on TaxTrail'
    },
    verification_all: {
      action: 'Verify All Receipts',
      algoAmount: 0.15,
      microAlgoAmount: 150000,
      description: 'Fee for verifying all receipts on TaxTrail'
    },
    verification_rerun: {
      action: 'Re-run Verification',
      algoAmount: 0.10,
      microAlgoAmount: 100000,
      description: 'Fee for re-running verification analysis on TaxTrail'
    },
    proof_generation: {
      action: 'Generate Blockchain Proof',
      algoAmount: 0.25,
      microAlgoAmount: 250000,
      description: 'Fee for generating cryptographic blockchain proof on TaxTrail'
    }
  }
};

module.exports = PAYMENT_CONFIG;
