# LedgerGuard: Dynamic Multi-Tenant Zero-Knowledge Billing Engine

An enterprise-grade SaaS billing engine designed for strict data isolation, fail-proof ledgers, and real-time analytics. This project is built as part of the Infotact Solutions Web Development Internship.

## 🚀 Core Features
- **Multi-Tenant Architecture:** Dynamic database provisioning at runtime based on the JWT payload. Every company gets an isolated database instance.
- **Zero-Knowledge Security:** RSA-256 asymmetric encryption for API route validation and payload authenticity. Tokens are signed with a Private Key and verified with a Public Key.
- **Idempotent Ledger:** Prevents double-charging during network failures using MongoDB ACID transactions and unique idempotency keys.
- **Real-Time Updates:** Instant dashboard updates using WebSockets (Socket.io) without requiring a page reload.
- **Analytics Pipeline:** MongoDB Aggregation for real-time revenue and usage metrics visualized with Chart.js.
- **Brute-Force Protection:** Strict rate limiting implemented on the login route to block multiple failed attempts and prevent unauthorized access.

## 💻 Tech Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Chart.js, Socket.io-client
- **Backend:** Node.js, Express.js, TypeScript, Socket.io
- **Database:** MongoDB, Mongoose (Dynamic Connections)
- **Security:** JWT (RSA-256 Asymmetric Cryptography), Bcrypt.js

## 🛠️ Local Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/nikhil-nishad-source/LedgerGuard-Infotact.git
cd LedgerGuard-Infotact

2. Backend Setup
bash
cd ledgerguard-backend
npm install
Generate RSA Keys (Crucial Step):
Create a file named generate-keys.js in the backend root and paste this code:

javascript
const crypto = require('crypto');
const fs = require('fs');

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

fs.writeFileSync('private.pem', privateKey);
fs.writeFileSync('public.pem', publicKey);
console.log('Keys generated successfully!');
Run it:

bash
node generate-keys.js
(You can delete generate-keys.js after running it once).

Environment Variables:
Create a .env file in the backend root and add the following:

env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_PRIVATE_KEY_PATH=./private.pem
JWT_PUBLIC_KEY_PATH=./public.pem
Start Backend:

bash
npm run dev
3. Frontend Setup
Open a new terminal window:

bash
cd ledgerguard-frontend
npm install
npm run dev

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user/tenant.
- `POST /api/auth/login` - Authenticate user and receive RSA-256 JWT token.

### Billing
- `GET /api/billing` - Fetch all invoices for the logged-in tenant.
- `POST /api/billing` - Create a new invoice (requires `idempotencyKey`).
- `GET /api/billing/analytics` - Fetch aggregated revenue and usage metrics.

### Tenant Management
- `GET /api/tenant/dashboard-stats` - Fetch isolated tenant statistics.

📊 Architecture Overview
API Gateway: Intercepts requests, decodes RSA-256 JWT, and routes based on tenantId.

Dynamic DB Pool: Connects to isolated MongoDB clusters (e.g., ledgerguard_company_a, ledgerguard_company_b) on the fly.

Transaction Layer: Uses MongoDB sessions to ensure atomicity in billing operations.

👥 Team
Nikhil Nishad (Team Lead / Backend & Security)

Riddhik Vinod Kumbhar (Frontend Dashboard & Analytics)

Ankit Kumar (Ledger & Transactions)

Ganesh Raj Upadhyay (Database & Aggregation)

Patel Nikhil Kanhai (Auth UI, Billing UI & Testing)