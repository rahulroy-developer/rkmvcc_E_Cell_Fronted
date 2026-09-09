# Coding Guidelines & Architectural Standards

This document outlines the strict coding standards, security constraints, architectural patterns, and conventions expected within the **RKMVCC E-Cell Web Platform** repository. Compliance is mandatory for all contributions.

---

## 1. Cardinal Rule: Zero-Touch Public Website

> [!CAUTION]
> **STRICT SCOPE BOUNDARY**: The pre-existing public organization website (`src/App.jsx`, `src/components/*`) was built independently.
> - **DO NOT EDIT, RESTYLE, REFACTOR, OR REGENERATE** any existing public website frontend files.
> - All new team management, authentication, and administrative features must live exclusively within `src/team-portal/` or `server/`.
> - Public pages only consume live data via read-only REST endpoints (`/api/public/*`).

---

## 2. Monorepo Architectural Patterns

### Folder Boundaries
- **Frontend Core (`src/team-portal/`):** Houses all components, layouts, context providers, and pages for the private Team Portal.
- **Backend Core (`server/`):** Houses the Express REST API, Mongoose schemas, controllers, middlewares, scheduled cron tasks, and local file storage.
- **Root Files:** Only repository-level configurations (`package.json`, `vite.config.js`, `tailwind.config.js`, `README.md`, `passwords.md`).

### Service Layer Abstraction
- **Frontend HTTP Requests:** React components must never use raw `fetch()` or `axios()` calls with hardcoded URLs. All network calls must pass through the abstracted API client in `src/team-portal/services/api.js`.
- **Backend Business Logic:** Controllers must remain focused on HTTP validation and orchestration. Complex logic (Google Calendar, Meet link generation, Nodemailer transport) resides in `server/services/`.

---

## 3. Authentication & Security Standards

### Token Namespace Isolation
The application maintains three distinct, non-interchangeable JWT signing secrets in `server/.env`:
1. `JWT_SECRET_MEMBER` — Normal member sessions.
2. `JWT_SECRET_ADMIN` — Squad admin sessions.
3. `JWT_SECRET_SUPERADMIN` — Executive leadership sessions.

```javascript
// Rule: Never use a generic JWT_SECRET across roles.
// Route guards must check both signature and payload role:
export const requireAdminAuth = (req, res, next) => {
  const token = extractBearerToken(req);
  const decoded = jwt.verify(token, process.env.JWT_SECRET_ADMIN);
  if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
    return res.status(403).json({ success: false, error: 'FORBIDDEN_ROLE' });
  }
  req.user = decoded;
  next();
};
```

### 3-Admin Approval Consensus Protocol
Any mutation that affects the public site (notices) or changes member operational status (deactivation, reactivation, deletion) **must** pass through the `ApprovalRequest` state machine:
- Requires **3 distinct approvals** from Admins or Super Admins.
- **Duplicate voting is strictly blocked**: `approvals.includes(adminId)` check.
- **Self-voting is blocked**: An admin cannot vote to deactivate or delete themselves.
- **Automatic Execution**: The controller must automatically trigger state change on the 3rd valid approval.

### Squad Creation Governance
A `Team` cannot be created without at least 1 designated Admin. This is enforced at two layers:
1. **Mongoose Schema Layer:** `admins` array custom validator `val.length >= 1`.
2. **Controller Layer:** Explicit check returning HTTP `400 BAD_REQUEST` with a descriptive message if no admins are supplied.

---

## 4. File Storage & Upload Guidelines

File uploads are handled by `multer` and stored in `server/uploads/`:
- **File Types:**
  - Avatars / Portraits: `image/jpeg`, `image/png`, `image/webp` (Max 5MB).
  - Deliverable Attachments / Notices: `application/pdf`, `image/*`, `application/zip` (Max 25MB).
- **Naming Strategy:** All filenames must be sanitized and prefixed with a high-entropy timestamp: `${Date.now()}-${crypto.randomUUID()}-${safeName}`.
- **Serving:** Static assets are served via Express at `/uploads/*`.
- **Security:** Never execute uploaded files or trust user-provided extensions blindly.

---

## 5. Naming Conventions

- **`PascalCase`**:
  - React components and layouts (e.g., `DigitalIdCard.jsx`, `PortalDashboardLayout.jsx`).
  - Mongoose models (e.g., `User.js`, `ApprovalRequest.js`).
- **`camelCase`**:
  - Controller functions, service methods, state variables, and hooks (e.g., `verifyMember`, `useAuth`).
  - Mongoose schema fields (e.g., `passwordHash`, `whyJoinUs`, `ecellId`).
- **`kebab-case`**:
  - URL slugs and API routes (e.g., `/api/admin/verify-member`, `/team-portal/login/superadmin`).
  - Config files and static asset files (e.g., `tailwind.config.js`).

---

## 6. Error Handling & API Response Format

All API responses must follow a standardized JSON schema:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

### Failure Response
```json
{
  "success": false,
  "error": "INSUFFICIENT_APPROVALS",
  "message": "This action requires at least 3 admin approvals."
}
```

- **HTTP Status Codes:**
  - `200 OK`: Successful read or update.
  - `201 Created`: Entity created.
  - `400 Bad Request`: Validation failure or business rule violation (e.g., missing team admin).
  - `401 Unauthorized`: Missing or invalid JWT.
  - `403 Forbidden`: Role permission mismatch.
  - `404 Not Found`: Target entity not found.
  - `409 Conflict`: Unique index violation (e.g., duplicate email).
  - `500 Internal Server Error`: Unhandled server exception.

---

## 7. Audit Logging

Every sensitive state change must produce an immutable record in the `AuditLog` collection:
- `NOTICE_PUBLISH_REQUESTED`
- `APPROVAL_VOTE_CAST`
- `CONSENSUS_EXECUTED`
- `MEMBER_VERIFIED`
- `MEMBER_STATUS_CHANGED`
- `ROLE_ELEVATED`
- `TEAM_CREATED`

Records must capture `actor`, `actorName`, `role`, `action`, `targetType`, `targetId`, and client `ip`.

---

## 8. Related Documentation Links

- 🔑 **[Default Passwords & Access Guide](../pass%20word.md)**
- 📖 **[System Architecture & Data Models](./architecture.md)**
- 📋 **[Engineering README & API Catalog](./README.md)**
- 🧭 **[Engineering Roadmap](./roadmap.md)**
- 🤝 **[Contributing Standards](./CONTRIBUTING.md)**
