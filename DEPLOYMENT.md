# AgroHelper — Production Deployment & Dockerization Guide

This document provides complete instructions for deploying the **AgroHelper** platform into production using Docker and Docker Compose.

---

## 1. System Architecture Overview

AgroHelper follows a containerized, 3-tier production microservices architecture designed for security, scalability, and high performance:

```
                      +-----------------------------+
                      |       Internet / Client     |
                      +--------------+--------------+
                                     |
                                HTTP Port 80
                                     v
                      +-----------------------------+
                      |   Nginx Alpine Container    |
                      |    (agrohelper-frontend)    |
                      +--------------+--------------+
                                     |
               +---------------------+---------------------+
               |                                           |
         Static Assets (SPA)                          /api/* Proxy
               |                                           |
               v                                           v
      +-----------------+                     +---------------------------+
      |  React 19 Dist  |                     | Node.js 22 Express API    |
      |   (Vite Build)  |                     |   (agrohelper-backend)    |
      +-----------------+                     +-------------+-------------+
                                                            |
                                                     TCP Port 3306
                                                            |
                                                            v
                                              +---------------------------+
                                              |       MySQL 8.4 Database  |
                                              |    (agrohelper-mysql)     |
                                              +-------------+-------------+
                                                            |
                                                            v
                                              +---------------------------+
                                              | Persistent Docker Volume  |
                                              |  (agrohelper_mysql_data)  |
                                              +---------------------------+
```

### Architecture Components
1. **Frontend Container (`agrohelper-frontend`)**:
   - Built with Node.js 22 Alpine, served by Nginx 1.27 Alpine.
   - Handles Single Page Application (SPA) fallback routing.
   - Implements reverse proxy forwarding for `/api/*` to the backend.
   - Enforces HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`, etc.).
   - Optimized Gzip compression and long-lived browser caching for hashed bundles in `/assets/`.

2. **Backend Container (`agrohelper-backend`)**:
   - Built with Node.js 22 Alpine in multi-stage compilation.
   - Runs as non-root user (`node`) for security compliance.
   - Express 4.x REST API with Helmet security middleware, CORS protection, and Rate Limiting.
   - Automatic database migration and seeds on startup.
   - Graceful shutdown handlers for `SIGINT` and `SIGTERM`.
   - Healthcheck endpoint at `GET /api/health`.

3. **Database Container (`agrohelper-mysql`)**:
   - Official `mysql:8.4` image with UTF8MB4 charset for full Bengali typography support.
   - Persistent named volume `agrohelper_mysql_data` ensuring zero data loss on restarts.
   - Built-in `mysqladmin ping` container healthcheck.
   - **Dual Database Engine**: The backend also has embedded SQLite fallback if MySQL is offline.

---

## 2. System Requirements

- **Operating System**: Linux (Ubuntu 22.04 LTS / Debian 12 / RHEL 9 recommended), macOS, or Windows with WSL2.
- **Docker Engine**: Version 24.0 or higher.
- **Docker Compose**: Version 2.20 or higher (`docker compose`).
- **RAM**: Minimum 2 GB (4 GB recommended for production workloads).
- **Disk Space**: Minimum 10 GB free space for containers and database volumes.
- **Network Ports**:
  - `80` (HTTP Web traffic)
  - `5000` (Optional backend direct access, firewalled in strict production)
  - `3306` (Optional database access, firewalled in strict production)

---

## 3. Quick Start Deployment

Deploy the entire AgroHelper stack in a single command:

```bash
# 1. Clone or navigate to the repository root
cd AgroHelper

# 2. Copy the production environment template
cp .env.example .env

# 3. Edit environment variables (set strong passwords and secrets)
nano .env

# 4. Build and start all containers in detached mode
docker compose up -d --build

# 5. Check container status
docker compose ps
```

Visit `http://localhost` (or your server's public IP) in your browser.

---

## 4. Environment Variables Configuration

Create a `.env` file in the project root:

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `FRONTEND_PORT` | `80` | Host port mapped to Nginx web frontend |
| `BACKEND_PORT_BIND` | `5000` | Host port mapped to backend REST API |
| `DB_PORT_BIND` | `3306` | Host port mapped to MySQL database |
| `DB_ROOT_PASSWORD` | `agrohelper_root_secure_pass_2026` | MySQL root administrative password |
| `DB_NAME` | `agrohelper` | Production database name |
| `DB_USER` | `agro_user` | Application database username |
| `DB_PASSWORD` | `agro_pass_2026` | Application database password |
| `JWT_SECRET` | *(64+ random hex characters)* | Secret key for signing authentication tokens |
| `JWT_EXPIRES_IN` | `7d` | Token expiry duration |
| `CORS_ORIGIN` | `http://localhost,http://localhost:80` | Allowed origins for cross-origin requests |

---

## 5. Service Management Commands

### Viewing Logs
```bash
# View aggregated logs from all services
docker compose logs -f

# View logs for a specific container
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql
```

### Stopping & Restarting Services
```bash
# Stop containers without removing volumes
docker compose stop

# Start stopped containers
docker compose start

# Restart a specific service (e.g. after config change)
docker compose restart backend

# Completely take down containers and network (preserves database volume)
docker compose down

# Take down containers AND delete database volume (DANGER: destroys all data)
docker compose down -v
```

---

## 6. Database Persistence & Backup / Restore

Database data is stored safely in Docker named volume `agrohelper_mysql_data`.

### Automated / Manual Backup
To create a complete SQL backup of the MySQL database:

```bash
# Run mysqldump inside the container and output to host backup.sql
docker exec agrohelper-mysql mysqldump -u root -p"agrohelper_root_secure_pass_2026" agrohelper > agrohelper_backup_$(date +%Y%m%d_%H%M%S).sql
```

### Database Restore
To restore from an existing SQL backup file:

```bash
# Restore SQL dump into the running MySQL container
docker exec -i agrohelper-mysql mysql -u root -p"agrohelper_root_secure_pass_2026" agrohelper < agrohelper_backup_20261119.sql
```

---

## 7. Health Checks & Verification

Each service includes built-in container health checks:

- **Frontend Health**: `wget -q --spider http://localhost/ || exit 1`
- **Backend Health**: `wget -q --spider http://localhost:5000/api/health || exit 1`
- **MySQL Health**: `mysqladmin ping -h localhost -u root -p${MYSQL_ROOT_PASSWORD} || exit 1`

Verify status via terminal:
```bash
# Inspect container health states
docker compose ps

# Check API health check directly
curl -i http://localhost/api/health
```

Expected output:
```json
{
  "success": true,
  "status": "ok",
  "system": "AgroHelper REST API Server",
  "version": "1.0.0-Phase11",
  "database": "connected",
  "timestamp": "2026-11-19T17:16:00.000Z"
}
```

---

## 8. Security Hardening Checklist

1. **Non-Root User Execution**:
   The backend container runs under the `node` non-privileged system user (`UID 1000`), mitigating container escape risks.
2. **Reverse Proxy Shield**:
   Frontend Nginx blocks direct external access to internal backend ports when deployed behind a firewall.
3. **Helmet Security Headers**:
   Includes `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Strict-Transport-Security` (when TLS terminated).
4. **Rate Limiting**:
   Protects against brute force and DDoS attacks by capping requests at 1000 per 15 minutes per IP window.
5. **No Stack Traces in Production**:
   Internal server error responses return sanitized messages in production (`NODE_ENV=production`).
6. **Secrets Isolation**:
   No credentials, passwords, or JWT secrets are hardcoded in source code or Dockerfiles.

---

## 9. Troubleshooting & FAQ

### 1. Port 80 is already in use
If another web server (Apache, IIS, another Nginx) is running on port 80:
```bash
# Change FRONTEND_PORT in .env
FRONTEND_PORT=8080
docker compose up -d
```
Then visit `http://localhost:8080`.

### 2. Backend fails waiting for MySQL
The backend container is configured with `condition: service_healthy` on MySQL. During initial container setup, MySQL may take 15–30 seconds to initialize tables and grant privileges. Check MySQL progress with:
```bash
docker compose logs -f mysql
```

### 3. Rebuilding after source code modification
```bash
docker compose up -d --build --force-recreate
```
