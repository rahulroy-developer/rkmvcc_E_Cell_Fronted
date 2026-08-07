# E-Cell Web Portal

A full-stack web application built for the college Entrepreneurship Cell (E-Cell) using the MERN stack. This repository serves as the core infrastructure for both the public-facing organization website and the secure, internal administration dashboard.

## System Context

The system is bifurcated into two primary access contexts:
- **Public Site:** A read-only interface providing unauthenticated users with access to public notices, upcoming events, and the core team directory.
- **Internal Dashboard:** A secure, role-based portal for E-Cell members to manage tasks, schedules, communications, and organizational operations.

## Core Features

- **Multi-Tier Authentication:** Independent authentication flows enforcing strict namespaces for Normal Members, Admins, and Super Admins via stateless JWTs.
- **Onboarding & Verification Pipeline:** Automated workflows requiring profile completion and Admin verification prior to dashboard access provisioning.
- **Cryptographic Digital ID Generation:** Dynamic, QR-coded identification cards automatically generated for verified members to prove authenticity.
- **Consensus Approval State Machine:** Critical state mutations (e.g., publishing global notices, member deactivation) are guarded by a 3-Admin consensus threshold to prevent unilateral actions.
- **Task & Schedule Management:** End-to-end task assignment and submission tracking, coupled with Google Calendar API integration for automated Google Meet link provisioning.
- **Team Chat & Document Sharing:** Real-time WebSocket-based messaging within partitioned teams, supporting multicloud object storage for document and image attachments.
- **Automated Event Notifications:** Event-driven in-app notifications and chronologically scheduled SMTP email dispatches for deadlines and meetings.

## Tech Stack

### Frontend
- **Framework:** React (Vite)
- **Routing:** React Router
- **State Management:** Context API (or Redux Toolkit)
- **HTTP Client:** Axios

### Backend
- **Core Runtime:** Node.js with Express
- **Database:** MongoDB (Object Document Mapping via Mongoose)
- **Authentication:** `jsonwebtoken` (JWT)
- **Real-Time Communication:** `socket.io` (WebSockets)
- **Cloud Storage:** Multicloud Storage SDK (e.g., AWS S3, Google Cloud Storage)
- **External APIs:** `googleapis` (Google Calendar)
- **Email Service:** `nodemailer` (SMTP)
- **Background Jobs:** `node-cron`
- **Utilities:** `qrcode` (ID Generation), `multer` (Local File Parsing)

## Quick Start & Local Development

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB instance (Local or Atlas)
- Google Cloud Console Project (with Calendar API enabled and Service Account credentials)
- Cloud Storage Account (AWS S3 or GCP Storage bucket)

### Environment Variables
Create a `.env` file in the `server/` directory and configure the following variables:
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecell_db
JWT_SECRET=your_super_secret_key
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=user@example.com
SMTP_PASS=password
GOOGLE_CALENDAR_CLIENT_ID=your_client_id
GOOGLE_CALENDAR_CLIENT_SECRET=your_client_secret
CLOUD_STORAGE_BUCKET=your_bucket_name
```

### Installation
1. Clone the repository.
2. Install server dependencies:
   ```bash
   cd server
   npm install
   ```
3. Install client dependencies:
   ```bash
   cd ../client
   npm install
   ```
4. Start the development servers:
   ```bash
   # Terminal 1 (Backend)
   cd server && npm run dev

   # Terminal 2 (Frontend)
   cd client && npm run dev
   ```

## Documentation Directory

Comprehensive technical documentation is maintained within the `docs/` directory:
- [System Architecture & Data Models](./architecture.md)
- [Engineering Roadmap](./roadmap.md)
- [Coding Guidelines](./coding-guidelines.md)
- [Contributing Standards](./CONTRIBUTING.md)