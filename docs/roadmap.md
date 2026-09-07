# Engineering Roadmap & Milestones

This document tracks the chronological engineering progress and future vision for the **RKMVCC E-Cell Web Platform**.

---

## Product Vision

To engineer a resilient, highly secure, and intuitive platform that automates the internal operations of the **Ramakrishna Mission Vivekananda Centenary College (RKMVCC) Entrepreneurship Cell** while presenting public-facing notices, team rosters, and events without compromising operational boundaries. The platform enforces multi-tier role-based access control, cryptographic verification, and an immutable 3-Admin consensus audit trail for all high-impact organizational decisions.

---

## Completed Epics (v1.0.0 Production Release)

### ✅ Epic 1: Foundation & Backend Architecture
- [x] **Monorepo Architecture:** Structured clean separation between root React/Vite client and Express `server/`.
- [x] **Database Schema Definitions:** Configured MongoDB connection pooling and designed 8 Mongoose models (`User`, `Team`, `Task`, `Notice`, `ApprovalRequest`, `Event`, `Notification`, `AuditLog`).
- [x] **File Storage Service:** Configured `multer` for secure local file storage in `server/uploads/` with MIME-type filtering and safe collision-resistant filename hashing.
- [x] **Scheduled Task Engine:** Implemented `node-cron` runners for automated hourly checks to expire stale approval requests and dispatch meeting alerts.

### ✅ Epic 2: Identity & Access Management (IAM)
- [x] **Three Independent Auth Namespaces:** Implemented isolated login routes and separate JWT signing secrets (`JWT_SECRET_MEMBER`, `JWT_SECRET_ADMIN`, `JWT_SECRET_SUPERADMIN`).
- [x] **Bcrypt Password Security:** Enforced 10-round salt hashing on all member and administrative passwords.
- [x] **Role-Guarded Middlewares:** Built strict route guards (`requireMemberAuth`, `requireAdminAuth`, `requireSuperAdminAuth`) rejecting mismatched token scopes.
- [x] **Onboarding & Verification Pipeline:** Built self-service registration capturing applicant statements (*"Why join us?"*) and social links, gating dashboard privileges behind Admin verification.
- [x] **Profile Completion Gate:** Implemented post-signup portrait upload flow for members who deferred photo upload during registration.

### ✅ Epic 3: Core Business Logic & 3-Admin Consensus Protocol
- [x] **Consensus State Machine:** Built the `ApprovalRequest` entity requiring 3 distinct Admin/Super Admin votes for notice publishing, member deactivations, reactivations, and soft deletes.
- [x] **Duplicate-Vote Prevention:** Enforced array uniqueness checks preventing admins from voting multiple times on the same request.
- [x] **Self-Approval Guard:** Blocked administrators from approving their own deactivation or removal requests.
- [x] **Automated Action Dispatcher:** Automatically updates notice status to `published` or changes user status once the 3rd approval is logged.
- [x] **Immutable Audit Trails:** Integrated automatic logging across all sensitive consensus and administrative actions.

### ✅ Epic 4: Team Operations & Deliverables Management
- [x] **Team Squad Governance:** Implemented team creation enforcing at both schema and controller levels that **at least 1 Admin is assigned to every team**.
- [x] **Deliverables & Tasks Engine:** Built admin task assignment and member submission pipeline supporting external URLs, executive notes, and uploaded attachments.
- [x] **Submission Review:** Built admin interface to approve deliverables or request revisions.
- [x] **Calendar & Meet Integration:** Built Google Calendar integration with automatic Google Meet video room link generation (with local mock fallbacks for offline development).
- [x] **Notifications Feed:** Built in-app notification center for real-time task, meeting, and verification alerts.

### ✅ Epic 5: Frontend Dashboards & Public Interface
- [x] **Zero-Touch Public Site Preservation:** Maintained 100% integrity of the pre-existing public site (`src/App.jsx`, `src/components/*`).
- [x] **Hidden Team Portal (`/team-portal/*`):** Created standalone, un-navigable portal with dedicated layout, role-specific styling, and direct route access.
- [x] **3D Digital ID Card:** Built an interactive holographic card featuring an authenticating QR code that links to the public verification endpoint.
- [x] **Public Verification Gateway (`/verify/:ecellId`):** Created a read-only credential verification page showing verified membership status without exposing private contact info.
- [x] **Responsive Mobile Experience:** Designed clean desktop and mobile-responsive dashboards for all three roles.

### ✅ Epic 6: Security Audit & Automated Integration Testing
- [x] **Automated E2E Integration Suite:** Developed `server/test_flow.js` covering 10 end-to-end integration scenarios (auth tiers, consensus approvals, team governance, submissions).
- [x] **Rate Limiting & Headers:** Hardened Express with `express-rate-limit`, `helmet`, and strict `cors` origins.
- [x] **Search Engine Privacy:** Added `robots.txt` disallowing search engine crawlers from indexing `/team-portal/*`.
- [x] **Frontend Production Build:** Verified clean Vite production build compilation (`npm run build`) with zero linting or JSX syntax errors.

---

## Future Roadmap (v1.1.0 & Beyond)

### 🚀 Epic 7: Cloud Scalability & Communication Enhancements
- [ ] **Real-Time WebSocket Chat:** Add Socket.io partitioned chat rooms for team squads with typing indicators and read receipts.
- [ ] **Multi-Cloud Storage Driver:** Abstract the storage service to seamlessly toggle between local disk (`/server/uploads`), AWS S3, Google Cloud Storage, or Cloudinary via `.env` configuration.
- [ ] **Docker Containerization:** Create unified `Dockerfile` and `docker-compose.yml` configs for one-command deployment across VPS or cloud platforms.
- [ ] **Export & Reporting:** Generate PDF summaries and CSV exports for team task completion metrics and consensus voting history.

---

## Related Documentation Links

- 🔑 **[Default Passwords & Access Guide](../pass%20word.md)**
- 📖 **[System Architecture & Data Models](./architecture.md)**
- 📋 **[Engineering README & API Catalog](./README.md)**
- 📐 **[Coding Guidelines & Standards](./coding-guidelines.md)**
- 🤝 **[Contributing Standards](./CONTRIBUTING.md)**
