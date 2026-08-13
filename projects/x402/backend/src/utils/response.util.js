/**
 * Response Utility for standard HTTP responses and HTTP 402 Payment Required responses.
 */

const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data
  });
};

const sendPaymentRequired = (res, paymentRequirement) => {
  const {
    actionKey,
    actionName,
    algoAmount,
    microAlgoAmount,
    merchantWallet,
    network,
    paymentId,
    challenge
  } = paymentRequirement;

  // Set HTTP 402 Payment Required header & metadata
  res.setHeader('X-Payment-Required', 'true');
  res.setHeader('X-Payment-Amount', algoAmount.toString());
  res.setHeader('X-Payment-Currency', 'ALGO');
  res.setHeader('X-Payment-Recipient', merchantWallet);

  return res.status(402).json({
    status: 'payment_required',
    code: 402,
    message: `Payment of ${algoAmount} ALGO required to perform action: ${actionName}`,
    payment: {
      required: true,
      action: actionKey,
      actionName,
      amount: {
        algo: algoAmount,
        microAlgo: microAlgoAmount,
        currency: 'ALGO'
      },
      merchantWallet,
      network,
      paymentId,
      challenge,
      instruction: 'Submit transaction ID in X-Payment-TxID header or Authorization header after signing via Pera Wallet or Lute Wallet.',
      supportedWallets: ['Pera Wallet', 'Lute Wallet']
    }
  });
};

const sendError = (res, message = 'Internal Server Error', statusCode = 500, errorDetails = null) => {
  return res.status(statusCode).json({
    status: 'error',
    code: statusCode,
    message,
    error: errorDetails
  });
};

module.exports = {
  sendSuccess,
  sendPaymentRequired,
  sendError
};
