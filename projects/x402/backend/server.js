/**
 * TaxTrail x402 Service Entry Point
 * Starts HTTP server on configured PORT.
 */

require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 4020;

const server = app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` TaxTrail x402 Payment Service Running on Port ${PORT}`);
  console.log(` Algorand Network : ${process.env.ALGORAND_NETWORK || 'testnet'}`);
  console.log(` Algorand API     : ${process.env.ALGORAND_API || 'https://testnet-api.algonode.cloud'}`);
  console.log(` x402 Enforced    : ${process.env.X402_ENABLED !== 'false'}`);
  console.log(` Health Check     : http://localhost:${PORT}/health`);
  console.log(`====================================================`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down x402 server...');
  server.close(() => {
    console.log('x402 server closed.');
  });
});

module.exports = server;
