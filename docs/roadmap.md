# Project Roadmap

The E-Cell Web Portal development is broken down into the following phases:

## Phase 1: Foundation & Backend Setup
- [ ] Initialize Node.js/Express server and React/Vite client folder structures.
- [ ] Setup MongoDB connection and Mongoose schemas (User, Team, Task, Notice, etc.).
- [ ] Implement error handling middlewares and input validation logic.
- [ ] Implement `multer` for local file uploads (`/uploads` directory).

## Phase 2: Authentication & Onboarding
- [ ] Build the single signup endpoint.
- [ ] Implement the 3 separate login routes for Member, Admin, and Super Admin.
- [ ] Configure JWT token namespaces and backend route guards (RBAC).
- [ ] Build the Onboarding flow (Profile completion enforcement).
- [ ] Create the Verification queue for Admins to approve new signups.

## Phase 3: Core Logic & 3-Admin Approvals
- [ ] Implement the `ApprovalRequest` system.
- [ ] Create the Notice submission and publishing logic (tied to approvals).
- [ ] Create member deactivation/reactivation/deletion logic (tied to approvals).
- [ ] Implement the `node-cron` job to expire old approval requests.
- [ ] Ensure duplicate-vote prevention and audit logging.

## Phase 4: Tasks, Teams & Calendar Integration
- [ ] Build the Super Admin endpoints to create Teams and assign members.
- [ ] Implement Task creation, assignment, and submission routes.
- [ ] Integrate Google Calendar API for automatic Meet link generation on Event creation.
- [ ] Integrate Nodemailer for email notifications (task deadlines, verifications, meetings).

## Phase 5: Frontend Development & Dashboard UI
- [ ] Setup React Router with protected routes based on the 3 roles.
- [ ] Build the Public-facing site (Home, About, Team, Notice).
- [ ] Build the Member Dashboard (Task view, submissions, notifications).
- [ ] Build the Admin/Super Admin Dashboard (Task management, approval voting UI, Team management).
- [ ] Build the Digital ID Card component and integrate `qrcode` generation.
- [ ] Build the public "Verify Member" page accessible via the QR code.

## Phase 6: Polish & Deployment
- [ ] Perform security review (rate limiting, file validation, authorization bypass checks).
- [ ] Refine the UI/UX with a modern design system.
- [ ] Setup production deployment (e.g., Docker, VPS, Nginx, or standard PaaS).
