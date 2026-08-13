/**
 * Algorand Service
 * Interacts with Algorand node / REST API (Algod / Indexer) for transaction verification and Testnet support.
 */

const axios = require('axios');
const paymentConfig = require('../config/payment.config');

class AlgorandService {
  constructor() {
    this.apiBase = paymentConfig.algodApi;
    this.token = paymentConfig.algodToken;
    this.network = paymentConfig.network;
    this.merchantWallet = paymentConfig.merchantWallet;
  }

  /**
   * Helper to format request headers for Algod API
   */
  getHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) {
      headers['X-Algo-API-Token'] = this.token;
    }
    return headers;
  }

  /**
   * Converts ALGO to MicroAlgos (1 ALGO = 1,000,000 MicroAlgos)
   */
  algoToMicroAlgo(algoAmount) {
    return Math.round(algoAmount * 1000000);
  }

  /**
   * Converts MicroAlgos to ALGO
   */
  microAlgoToAlgo(microAlgoAmount) {
    return microAlgoAmount / 1000000;
  }

  /**
   * Fetches pending transaction details by txId from Algorand Algod API
   */
  async getPendingTransaction(txId) {
    try {
      const response = await axios.get(
        `${this.apiBase}/v2/transactions/pending/${txId}`,
        { headers: this.getHeaders() }
      );
      return response.data;
    } catch (error) {
      // Pending tx might return 404 if confirmed
      return null;
    }
  }

  /**
   * Fetches confirmed transaction info by txId from Indexer / Algod endpoint
   */
  async getConfirmedTransaction(txId) {
    try {
      // First try pending/confirmed algod endpoint
      const algodRes = await axios.get(
        `${this.apiBase}/v2/transactions/pending/${txId}`,
        { headers: this.getHeaders() }
      );
      if (algodRes.data && algodRes.data['confirmed-round'] > 0) {
        return algodRes.data;
      }
    } catch (error) {
      // Fall through to indexer query if needed
    }

    try {
      // Fallback: Query Indexer API (Algonode indexer format: testnet-idx.algonode.cloud)
      const indexerUrl = this.apiBase.replace('-api.', '-idx.');
      const idxRes = await axios.get(
        `${indexerUrl}/v2/transactions/${txId}`,
        { headers: this.getHeaders() }
      );
      return idxRes.data ? idxRes.data.transaction : null;
    } catch (err) {
      return null;
    }
  }

  /**
   * Verifies an Algorand payment transaction on-chain:
   * 1. Transaction exists and is confirmed.
   * 2. Recipient matches merchant wallet.
   * 3. Amount is greater than or equal to required microAlgos.
   */
  async verifyPaymentTx(txId, requiredMicroAlgos, expectedMerchantWallet = null) {
    const targetWallet = expectedMerchantWallet || this.merchantWallet;
    
    if (!txId || typeof txId !== 'string') {
      return { verified: false, reason: 'Invalid or missing transaction ID' };
    }

    const txInfo = await this.getConfirmedTransaction(txId);

    if (!txInfo) {
      return { verified: false, reason: 'Transaction not found or not yet confirmed on network' };
    }

    // Parse transaction fields based on Algod vs Indexer response formats
    const txnDetails = txInfo.txn ? txInfo.txn.txn : txInfo;
    const paymentDetails = txnDetails.payment || txnDetails.pay || (txInfo['payment-transaction'] ? txInfo['payment-transaction'] : null);
    
    const receiver = paymentDetails ? (paymentDetails.rcv || paymentDetails.receiver) : null;
    const amount = paymentDetails ? (paymentDetails.amt || paymentDetails.amount) : 0;
    const isConfirmed = (txInfo['confirmed-round'] > 0) || (txInfo['confirmed-round'] !== undefined);

    if (!isConfirmed) {
      return { verified: false, reason: 'Transaction is pending confirmation' };
    }

    if (targetWallet && receiver && receiver !== targetWallet) {
      return {
        verified: false,
        reason: `Receiver mismatch. Expected ${targetWallet}, got ${receiver}`
      };
    }

    if (amount < requiredMicroAlgos) {
      return {
        verified: false,
        reason: `Insufficient amount. Required ${requiredMicroAlgos} microALGO, received ${amount} microALGO`
      };
    }

    return {
      verified: true,
      txId,
      sender: txnDetails.snd || txnDetails.sender,
      receiver,
      amountMicroAlgo: amount,
      amountAlgo: this.microAlgoToAlgo(amount),
      confirmedRound: txInfo['confirmed-round']
    };
  }
}

module.exports = new AlgorandService();
