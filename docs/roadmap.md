# Engineering Roadmap

This document outlines the strategic product vision and the chronological engineering milestones for the E-Cell Web Portal. It is structured into defined Epics to facilitate sprint planning and issue tracking.

## Product Vision

To build a secure, highly scalable, and user-friendly portal that manages the internal operations of the Entrepreneurship Cell while seamlessly presenting public-facing data to the wider student body. The system must enforce strict role-based access control (RBAC) and maintain an immutable audit trail for critical organizational decisions via a multi-signature approval flow.

## Epics & Milestones

### Epic 1: Foundation & Backend Architecture
- [ ] **Setup Monorepo Structure:** Initialize Node.js/Express service and React/Vite client.
- [ ] **Database Provisioning:** Configure MongoDB connection pooling and define Mongoose schemas (User, Team, Task, Notice, ApprovalRequest).
- [ ] **Error Handling:** Implement centralized error catching middlewares and schema validation (Joi/Zod) at the API boundary.
- [ ] **Storage Strategy:** Implement `multer` for local file parsing, and abstract an interface for future cloud storage integration.

### Epic 2: Identity & Access Management (IAM)
- [ ] **Unified Registration:** Build a single signup endpoint with secure password hashing (bcrypt).
- [ ] **Role-Based Login:** Implement three distinct authentication routes (Member, Admin, Super Admin).
- [ ] **Token Issuance:** Configure JWT generation with isolated namespaces and scoped payloads.
- [ ] **Authorization Middleware:** Build robust backend route guards to verify JWT validity and enforce RBAC.
- [ ] **Verification Pipeline:** Build the Onboarding flow enforcing profile completion and the Admin Verification queue.

### Epic 3: Core Business Logic & Consensus Protocol
- [ ] **State Machine Definition:** Implement the `ApprovalRequest` entity to track pending multi-admin actions.
- [ ] **Voting Mechanism:** Build endpoints for Admins to cast and retract votes on pending requests, ensuring duplicate-vote prevention and audit logging.
- [ ] **Automated Execution:** Write the logic to automatically execute the target action (e.g., publishing a notice) once the 3-vote threshold is met.
- [ ] **Expiration Service:** Implement a `node-cron` scheduled job to expire pending approval requests older than 7 days.

### Epic 4: Team Operations & Real-Time Communication
- [ ] **Team Provisioning:** Build Super Admin endpoints to establish Teams and assign members/admins.
- [ ] **Task Engine:** Implement Task creation, assignment, tracking, and submission routes.
- [ ] **Real-Time Chat:** Integrate `socket.io` for partitioned, real-time messaging within Teams.
- [ ] **Multicloud Integration:** Integrate AWS S3 or GCP Storage SDKs for handling chat document and image uploads.
- [ ] **Calendar Integration:** Integrate the Google Calendar API for automated event creation and Google Meet link generation.
- [ ] **SMTP Notifications:** Integrate Nodemailer for dispatching critical event-driven emails (task deadlines, verifications, meeting invites).

### Epic 5: Frontend Dashboard & Public Interface
- [ ] **Routing Strategy:** Setup React Router with protected routes mapping to the 3 distinct roles.
- [ ] **Public Views:** Build the SEO-optimized public-facing site (Home, About, Team, Notices).
- [ ] **Member Experience:** Build the Member Dashboard focusing on Task views, submissions, and the Chat interface.
- [ ] **Admin Operations:** Build the Admin Dashboard focusing on Task management, the approval voting interface, and Team oversight.
- [ ] **Digital Identity:** Build the Digital ID Card React component and integrate `qrcode` generation for real-time verification mapping.

### Epic 6: Security Audit & Production Deployment
- [ ] **Security Hardening:** Implement rate limiting (express-rate-limit), HTTP header security (Helmet), and sanitize inputs to prevent NoSQL injection.
- [ ] **UX Polish:** Refine the interface utilizing a standardized design system (e.g., Material UI or Tailwind CSS).
- [ ] **CI/CD Pipeline:** Setup GitHub Actions for automated testing and build validation.
- [ ] **Deployment:** Containerize the application using Docker and deploy to production infrastructure (VPS, Nginx reverse proxy, or PaaS).
