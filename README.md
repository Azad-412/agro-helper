# AgroHelper (এগ্রোহেল্পার) — Smart Agricultural Consultation Platform

> **"আপনার ফসলের সমস্যার স্মার্ট সমাধান"** (Smart Solution for Your Crop Problems)

AgroHelper is a comprehensive, production-grade, Bangla-first agricultural consultation ecosystem engineered for farmers, certified agronomists, and administrators across Bangladesh. The platform combines preliminary AI anomaly detection with verified scientific prescriptions from certified agricultural experts (BARI, DAE, BRRI, and agricultural universities).

---

## 🏗️ Platform Architecture

AgroHelper is built with a decoupled modern full-stack architecture:
- **Frontend**: React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + React Router DOM v7 (Multi-Stage Docker Nginx Alpine)
- **Backend**: Node.js 22 + Express 4.x + TypeScript + RESTful APIs (Multi-Stage Docker Node Alpine)
- **Databases (Dual-Engine)**:
  - **Production**: MySQL 8.4 with persistent volume and UTF8MB4 Bengali typography support.
  - **Embedded / Dev**: Zero-dependency SQLite engine (`DatabaseSync`) for instantaneous local development.
- **Orchestration**: Docker Compose v2 with automated health checks, network isolation, and reverse proxy routing.

---

## 🚀 Quick Start (Production with Docker)

Deploy the entire production stack (Frontend, Backend API, and MySQL) with a single command:

```bash
# 1. Clone repository
git clone https://github.com/your-org/AgroHelper.git
cd AgroHelper

# 2. Setup production environment
cp .env.example .env

# 3. Launch with Docker Compose
docker compose up -d --build

# 4. Verify deployment
docker compose ps
```

Visit `http://localhost` (or your server's IP) to access the web application.
API Health endpoint: `http://localhost/api/health`

For complete production deployment instructions, backup scripts, and troubleshooting, read [DEPLOYMENT.md](file:///c:/Users/DFIT/Desktop/AgroHelper/DEPLOYMENT.md).

---

## 💻 Local Development (Without Docker)

You can run both frontend and backend concurrently in local development:

```bash
# 1. Install root & backend dependencies
npm install
npm --prefix server install

# 2. Start the Backend API (runs on http://localhost:5000 with Embedded SQLite)
npm run server

# 3. In another terminal, start Vite Frontend Dev Server (runs on http://localhost:5173)
npm run dev

# 4. Run tests & verification
npm run build
npm run server:build
npm run server:test
```

---

## 📦 Key Platform Modules

1. **Farmer Experience (`/dashboard/farmer`)**:
   - 4-Step agricultural problem submission with photo uploads.
   - Real-time treatment prescription tracking and timeline.
   - Voice consultation playback and advisory articles.

2. **Expert Portal (`/dashboard/expert`)**:
   - Incoming triage queue for crop disease cases.
   - 1-Click scientific prescription builder (active ingredient, dosage, frequency).
   - Verification credential status and case resolution metrics.

3. **Admin Dashboard (`/admin/dashboard`)**:
   - Complete User & Role Management (Farmer, Expert, Admin).
   - Expert Verification & Document Review.
   - Agricultural Problem Management & Case Assignment.
   - Crop Catalog & Advisory Content Management.
   - Support Ticketing & System Settings with JSON Backup/Export.
   - Real-time Audit Logging.

---

## 🔒 Security & Reliability (Phase 12 Production Hardened)

- **Non-Root Docker Containers**: Backend executes under the `node` non-privileged user.
- **Reverse Proxy**: Nginx routes `/api/` traffic directly to the backend container.
- **Security Headers**: Configured with Helmet and Nginx (`X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`).
- **Rate Limiting**: Protects all API endpoints against brute force and denial of service.
- **Data Persistence**: Dedicated named volume `agrohelper_mysql_data` prevents data loss.
- **Sanitized Production Errors**: Stack traces and internal database errors are withheld from client responses.

---

## 📄 Documentation

- [Production Deployment Guide (DEPLOYMENT.md)](file:///c:/Users/DFIT/Desktop/AgroHelper/DEPLOYMENT.md)
- [Backend API Documentation (server/README.md)](file:///c:/Users/DFIT/Desktop/AgroHelper/server/README.md)
