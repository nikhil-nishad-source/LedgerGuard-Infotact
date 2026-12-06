# LedgerGuard

> *Dynamic Multi-Tenant Zero-Knowledge Billing Engine — enterprise-grade billing with strict data isolation, fail-proof transactions, and real-time analytics.*

![Status](https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)

**LedgerGuard** is an enterprise-grade SaaS billing platform built on the MERN stack. Every company (tenant) gets its own isolated MongoDB database, every payment is protected against double charging, and managers see revenue and invoice data update in real time.

It exists to solve three problems that plague multi-tenant billing systems: **cross-tenant data leaks**, **duplicate charges caused by network failures**, and **lack of real-time visibility**.

![LedgerGuard Landing Page](ledgerguard-backend/docs/images/01-landing.webp)

---

## 📑 Table of Contents

- [🌐 Live Demo](#-live-demo)
- [🎭 Demo Credentials](#-demo-credentials)
- [✨ Key Features](#-key-features)
- [🏗️ Architecture & Tech Stack](#️-architecture--tech-stack)
- [🚀 Getting Started (Local Setup)](#-getting-started-local-setup)
- [📁 Project Structure](#-project-structure)
- [🔗 API Endpoints (Summary)](#-api-endpoints-summary)
- [👥 Team & Contributions](#-team--contributions)
- [📄 License / Acknowledgements](#-license--acknowledgements)

---

## 🌐 Live Demo

| Service | Link |
|---|---|
| 🖥️ **Frontend (Vercel)** | **[https://ledger-guard-infotact.vercel.app](https://ledger-guard-infotact.vercel.app)** |
| ⚙️ **Backend API (Render)** | **[https://ledgerguard-infotact-1.onrender.com](https://ledgerguard-infotact-1.onrender.com)** |

> ⏳ **Heads up:** the backend runs on Render's free tier, so it may take **~50 seconds to wake up** on the first request. After that, responses are fast.

---

## 🎭 Demo Credentials

- **Super Admin:** super@ledgerguard.com / superpassword123
- **Company Admin:** admin@company.com / password123

---

## ✨ Key Features

### 🏢 Company Admin (Tenant Level)

- 🔐 **RSA-256 Authentication**: secure registration and login
- 📊 **Real-time Dashboard**: five KPI cards (Revenue, Invoices, Pending, Avg Value, Paid Rate)
- 🧾 **Full CRUD Billing Ledger**: create, update, mark as paid, delete, with search, status filter, and pagination
- 📈 **Analytics**: line chart (revenue trend) and doughnut chart (distribution) with time-range filters (7d, 14d, 1m, 3m, 6m, 1y, All Time, Custom)
- ⚡ **WebSocket live updates**: no page refresh needed
- 🌙 **Dark Mode**
- 🚀 **Redis caching**: cache `HIT`/`MISS` and DB query time shown in the UI

**📸 Dashboard**

![Company Admin Dashboard with KPI cards](ledgerguard-backend/docs/images/02-dashboard.webp)

**📸 Billing Ledger**

![Billing Ledger with search, filters, pagination and Cache HIT](ledgerguard-backend/docs/images/03-billing-ledger.webp)

**📸 Analytics**

![Analytics with revenue trend and invoice distribution](ledgerguard-backend/docs/images/04-analytics.webp)

### 👑 Super Admin (God Mode)

- 🛠️ **Separate control panel** with its own layout
- 🏢 **View all companies** and **delete entire tenant databases**
- 🎭 **Impersonate any tenant** (Login As, opens in a new tab)
- 🌍 **Global platform overview** and combined analytics across all tenants

**📸 Companies**

![Super Admin: All Companies](ledgerguard-backend/docs/images/05-super-admin-companies.webp)

**📸 Global Analytics**

![Super Admin: Global Analytics](ledgerguard-backend/docs/images/06-super-admin-analytics.webp)

### 🛡️ Security & Reliability

- 🔑 RSA-256 asymmetric JWT (private key signs, public key verifies)
- 🚦 Rate limiting (5 failed logins trigger a 10-minute block)
- 🔄 ACID transactions with automatic rollback
- 🔒 Redis distributed locks and unique idempotency keys
- 🧩 Dynamic multi-tenancy (one database per company)

---

## 🏗️ Architecture & Tech Stack

### Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Chart.js, Socket.io-client |
| **Backend** | Node.js, Express.js, TypeScript, Socket.io, Worker Threads |
| **Database** | MongoDB (Mongoose ORM), Redis (caching + locks) |
| **Security** | JWT (RSA-256), Bcrypt.js, express-rate-limit |
| **Deployment** | Vercel (frontend), Render (backend), GitHub Actions (CI) |

### The 5-Pillar Architecture

```text
Client ──► API Gateway ──► Dynamic DB Pool ──► Idempotent Ledger
                │                                     │
                │                                  (Redis lock + ACID)
                ▼
        Analytics Engine ──► Real-Time Layer (Socket.io) ──► Clients
```

1. **🚪 API Gateway (Express + RSA-256 JWT):** verifies every request, extracts the `tenantId`, and routes it securely.
2. **🗄️ Dynamic Database Pool (Mongoose):** each tenant gets an isolated MongoDB database (e.g. `ledgerguard_company_a`), provisioned at runtime with cached connections.
3. **🔁 Idempotent Ledger (Redis + MongoDB ACID):** Redis locks block concurrent duplicates, MongoDB transactions roll back on failure, and a unique `idempotencyKey` stops retries.
4. **📊 Analytics Engine (`$facet` + Worker Threads):** one aggregation returns overview, monthly, and yearly stats, while heavy math runs off the main thread.
5. **📡 Real-Time Layer (Socket.io):** tenant-specific rooms (`tenant_<tenantId>`) push invoice create, update, and delete events instantly.

### ⚡ Performance Snapshot

| Test | Result |
|---|---|
| Local DB query | **2–3 ms** |
| Cloud DB query | ~69 ms |
| Cloud with Redis cache | **< 5 ms** |
| Concurrent duplicate request | `201 Created` then `409 Conflict` |
| Tenant isolation (A vs B) | Passed |

---

## 🚀 Getting Started (Local Setup)

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB Atlas** account (or any MongoDB instance that supports transactions)
- **Redis** (use [Memurai](https://www.memurai.com/) on Windows)

### 1️⃣ Clone the repository

```bash
git clone https://github.com/nikhil-nishad-source/LedgerGuard-Infotact.git
cd LedgerGuard-Infotact
```

### 2️⃣ Backend setup

```bash
cd ledgerguard-backend
npm install
```

Create a `.env` file in `ledgerguard-backend/`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net
REDIS_URL=redis://localhost:6379
JWT_PRIVATE_KEY=<your-rsa-private-key>
JWT_PUBLIC_KEY=<your-rsa-public-key>
```

> 💡 **Zero-config for local dev:** if `JWT_PRIVATE_KEY` and `JWT_PUBLIC_KEY` are not set, an RSA key pair is **generated automatically**. In production, supply keys through environment variables.

Start the server:

```bash
npm run dev
```

### 3️⃣ Frontend setup

```bash
cd ../ledgerguard-frontend
npm install
```

Create a `.env` file in `ledgerguard-frontend/`:

```env
VITE_API_URL=http://localhost:5000
```

Start the app:

```bash
npm run dev
```

Then open the URL printed by Vite (usually `http://localhost:5173`). 🎉

---

## 📁 Project Structure

```text
LedgerGuard-Infotact/
├── ledgerguard-backend/
│   ├── scripts/                         # backend root (outside src)
│   │   ├── benchmarkBilling.ts
│   │   └── testRedisConcurrency.ts
│   └── src/
│       ├── config/
│       │   └── dynamicDb.ts             # ⭐ per-tenant DB routing + cache
│       ├── controllers/
│       │   ├── authController.ts
│       │   ├── billingController.ts     # ⭐ ACID + idempotency + analytics
│       │   └── adminController.ts       # ⭐ Super Admin: tenants, impersonate
│       ├── middlewares/
│       │   ├── authMiddleware.ts
│       │   └── adminMiddleware.ts
│       ├── models/
│       │   ├── User.ts
│       │   └── Invoice.ts
│       ├── routes/
│       │   ├── authRoutes.ts
│       │   ├── billingRoutes.ts
│       │   └── adminRoutes.ts
│       ├── utils/
│       │   ├── redisLock.ts             # ⭐ Redis lock (NX/PX)
│       │   └── keyManager.ts            # ⭐ RSA key loading (env → file fallback)
│       ├── workers/
│       │   └── reportWorker.ts          # ⭐ Worker Thread analytics
│       ├── ensureKeys.ts                # ⭐ auto-generates RSA keys on startup
│       ├── createSuperAdmin.ts          # ⭐ seeded super admin script
│       └── index.ts
│
└── ledgerguard-frontend/
    └── src/
        ├── pages/                       # Landing, Login, Register, Dashboard,
        │                                # BillingLedger, Analytics, Admin pages,
        │                                # ImpersonateLogin
        └── components/                  # KpiCards, Sidebar, Navbar, ProtectedRoute,
                                         # DashboardLayout, SuperAdminLayout
```

---

## 🔗 API Endpoints (Summary)

| Category | Endpoint | Auth | Purpose |
|---|---|---|---|
| **Auth** | `POST /api/auth/register` | ❌ | Register a company and its admin |
| | `POST /api/auth/login` | ❌ | Log in and receive an RSA-256 JWT |
| **Billing** | `GET /api/billing?page=1&limit=10` | ✅ | Paginated invoice list |
| | `POST /api/billing` | ✅ | Create invoice (with `idempotencyKey`) |
| | `PUT /api/billing/:id` | ✅ | Update invoice status |
| | `DELETE /api/billing/:id` | ✅ | Delete invoice |
| | `GET /api/billing/analytics` | ✅ | Aggregated analytics |
| **Admin** | `GET /api/admin/tenants` | 👑 | List all companies |
| | `DELETE /api/admin/tenants/:tenantId` | 👑 | Delete a company and its database |
| | `POST /api/admin/impersonate` | 👑 | Log in as any tenant |
| | `GET /api/admin/overview` | 👑 | Global platform stats |
| | `GET /api/admin/invoices` · `/analytics` | 👑 | All invoices and combined revenue trend |

✅ = authenticated user  ·  👑 = Super Admin only

---

## 👥 Team & Contributions

**Team Group No 2** · Infotact Solutions Web Development Internship

| Member | Role | Contributions |
|---|---|---|
| **Nikhil Nishad** | Team Lead / Full-Stack Architect | Monorepo setup, RSA-256 auth, dynamic multi-tenant DB routing, API gateway, ACID + Redis locks, security, Socket.io, Super Admin panel, dashboards and ledger UI, deployment, code audits |
| **Riddhik Vinod Kumbhar** | Frontend UI/UX & Analytics | UI/UX design, analytics components |
| **Ankit Kumar** | Ledger & Transaction APIs | Billing ledger and transaction endpoints |
| **Ganesh Raj Upadhyay** | Database & Worker Threads | Database design, aggregations, Worker Threads |
| **Patel Nikhil Kanhai** | Auth UI, Testing, Documentation | Login/Register UI, testing, documentation |

---

## 📄 License / Acknowledgements

This project was built for the **Infotact Solutions Web Development Internship** (Nov 2026 – Jan 2027) as a final internship project.

### 🙏 Acknowledgements

- Our mentors at **Infotact Solutions** for their guidance and feedback throughout the internship.
- The entire **Team Group No 2** for the collaboration, code reviews, and late-night debugging sessions.
- The open-source communities behind **React, Node.js, MongoDB, Redis, Socket.io, and Chart.js**.

---

<p align="center">Built with ❤️ by Team Group No 2 · Infotact Solutions</p>
