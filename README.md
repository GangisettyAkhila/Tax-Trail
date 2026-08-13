TaxTrail
--------------
Pay-Per-Use Financial Record Verification Powered by x402 & Algorand

TaxTrail is a financial verification platform that enables users to upload receipts and bank statements, automatically reconcile transactions, and unlock verification results through x402-powered Algorand payments.

Instead of subscriptions or manual billing systems, users pay only when verification is executed. Each verification generates a cryptographic SHA-256 fingerprint and an Algorand transaction record, providing transparency and auditability.

Overview
-------------

TaxTrail streamlines financial record verification by combining automated transaction reconciliation with blockchain-based payment authorization.

Core Workflow
------------------
Upload Receipts
       ↓
Upload Bank Statements
       ↓
Request Verification
       ↓
HTTP 402 Payment Required
       ↓
Algorand Payment (0.10 ALGO)
       ↓
Verification Execution
       ↓
SHA-256 Proof Generation
       ↓
Verification Results


Key Features
----------------
Receipt Management
Receipt upload and management
CSV import support
Receipt status tracking
Bank Statement Processing
Statement upload and parsing
CSV import support
Transaction normalization
Automated Verification Engine
Receipt-to-transaction matching
Unmatched record detection
Verification summaries
Match percentage calculation
x402 Payment Integration
HTTP 402 Payment Required workflow
Pay-per-verification model
Algorand wallet integration
No subscriptions required
Blockchain Verification
Algorand TestNet integration
SHA-256 dataset fingerprinting
On-chain transaction verification
Verifiable payment records
Reporting
Verification summaries
Match statistics
Transaction proof details
Exportable verification reports
Technology Stack
Frontend
React
TypeScript
Vite
Tailwind CSS
React Router
Backend
FastAPI
Python
SQLAlchemy
Pydantic
Blockchain
Algorand
AlgoSDK
Pera Wallet
Lute Wallet
x402 Payment Flow
Deployment
Vercel
Render
Project Structure
TaxTrail/
│
├── TaxTrail-frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── TaxTrail-backend/
│   ├── api/
│   ├── services/
│   ├── models/
│   ├── database/
│   └── requirements.txt
│
└── README.md
Local Development
Backend Setup
cd TaxTrail-backend

python -m venv venv

# Windows
venv\Scripts\activate

pip install -r requirements.txt

uvicorn main:app --reload

Backend URL:

http://localhost:8000
Frontend Setup
cd TaxTrail-frontend

npm install

npm run dev

Frontend URL:

http://localhost:5173
Environment Variables
Frontend
VITE_API_BASE_URL=https://algopay-backend.onrender.com
Backend
ALGOD_SERVER=https://testnet-api.algonode.cloud
ALGOD_TOKEN=
ALGOD_PORT=
MERCHANT_WALLET=<merchant_wallet_address>
X402_PRICE_ALGO=0.10
Verification Workflow
Step 1: Upload Receipts

Upload receipt records for verification.

Step 2: Upload Bank Statements

Import bank statement transactions.

Step 3: Run Verification

Initiate the verification process.

Step 4: Approve Payment

Authorize the Algorand transaction required by the x402 payment flow.

Step 5: View Results

Review verification metrics, transaction details, and proof information.

Example Verification Output
Verification Complete

Receipts Uploaded: 10
Verified Receipts: 8
Review Required: 1
Unmatched Receipts: 1

Match Rate: 80%

Transaction ID:
EHLU45EYXJ6GTPXPOVK3URMJ3LGYTXIYCJS3HZRJJZCCGRB7VIEQ

Proof Status:
Confirmed on Algorand TestNet
Use Cases
Financial audits
Expense verification
Compliance workflows
Receipt reconciliation
Transaction validation
Pay-per-use verification services
Future Enhancements
Algorand MainNet support
Multi-wallet support
AI-assisted anomaly detection
Fraud detection workflows
Enterprise audit capabilities
Verification APIs
License

MIT License