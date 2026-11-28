# LedgerGuard: Dynamic Multi-Tenant Zero-Knowledge Billing Engine

An enterprise-grade SaaS billing engine designed for strict data isolation, fail-proof ledgers, and real-time analytics. This project is built as part of the Infotact Solutions Web Development Internship.

## 🚀 Core Features
- **Multi-Tenant Architecture:** Dynamic database provisioning at runtime based on the JWT payload. Every company gets an isolated MongoDB database instance.
- **Zero-Knowledge Security:** RSA-256 asymmetric encryption for API route validation and payload authenticity. Tokens are signed with a Private Key and verified with a Public Key.
- **Idempotent Ledger:** Prevents double-charging during network failures using MongoDB ACID transactions, unique idempotency keys, and **Redis Distributed Locks**.
- **Real-Time Updates:** Instant dashboard updates using WebSockets (Socket.io) without requiring a page reload.
- **Analytics Pipeline:** MongoDB `$facet` Aggregation for real-time revenue metrics, with heavy calculations offloaded to **Node.js Worker Threads**.
- **Global Error Handling:** Centralized error handler with standard API responses and transaction rollback status.
- **Auto-Generated RSA Keys:** Server automatically generates `private.pem` and `public.pem` on startup if they are missing (Zero-Config Setup).
- **Dark Mode & Premium UI:** Fully responsive UI with dark mode support, KPI cards, and interactive charts.

## 💻 Tech Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Chart.js, Socket.io-client
- **Backend:** Node.js, Express.js, TypeScript, Socket.io, Worker Threads
- **Database:** MongoDB, Mongoose, Redis (Caching & Locks)
- **Security:** JWT (RSA-256 Asymmetric Cryptography), Bcrypt.js, express-rate-limit

## 🛠️ Local Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/nikhil-nishad-source/LedgerGuard-Infotact.git
cd LedgerGuard-Infotact

2. Backend Setup
bash
cd ledgerguard-backend
npm install
Environment Variables:
Create a .env file in the backend root and add the following:

env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
REDIS_URL=redis://127.0.0.1:6379
JWT_PRIVATE_KEY_PATH=./private.pem
JWT_PUBLIC_KEY_PATH=./public.pem
Start Backend:

bash
npm run dev
Note: The server will automatically generate RSA keys if they are missing.

3. Frontend Setup
Open a new terminal window:

bash
cd ledgerguard-frontend
npm install
npm run dev
🔗 API Endpoints
Authentication
POST /api/auth/register - Register a new user/tenant.

POST /api/auth/login - Authenticate user and receive RSA-256 JWT token.

Billing
GET /api/billing - Fetch all invoices for the logged-in tenant.

POST /api/billing - Create a new invoice (requires idempotencyKey).

PUT /api/billing/:id - Update invoice status (pending/paid).

DELETE /api/billing/:id - Delete an invoice.

GET /api/billing/analytics - Fetch aggregated revenue and usage metrics.

Tenant Management
GET /api/tenant/dashboard-stats - Fetch isolated tenant statistics.

📊 Architecture Overview
API Gateway: Intercepts requests, decodes RSA-256 JWT, and routes based on tenantId.

Dynamic DB Pool: Connects to isolated MongoDB clusters (e.g., ledgerguard_company_a, ledgerguard_company_b) on the fly.

Transaction Layer: Uses MongoDB sessions + Redis locks to ensure atomicity and prevent duplicate payments.

Analytics Layer: Uses MongoDB $facet for aggregation and Worker Threads for heavy calculations.

👥 Team
Nikhil Nishad (Team Lead / Core Architecture, Security, Frontend)

Riddhik Vinod Kumbhar (Frontend UI, Analytics Components)

Ankit Kumar (Ledger & Transactions, Update/Delete APIs)

Ganesh Raj Upadhyay (Database, Worker Threads, Aggregation)

Patel Nikhil Kanhai (Auth UI, Billing UI, Testing)