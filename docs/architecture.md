# Architecture & Data Models

This document outlines the overarching system architecture, logic workflows, data models, and directory structure for the **RKMVCC E-Cell Web Platform**.

---

## 1. Overall System Architecture

The platform is designed around strict separation of concerns between the **Public-Facing Organization Website** and the **Hidden, Multi-Tier Team Portal & Backend API**.

### System-Wide Data Flow Diagram (DFD)

The diagram below maps how different actors interact with the React Frontend, which communicates with the Express Backend. The Backend then interfaces with MongoDB, local static storage, Google Calendar / Meet APIs, Nodemailer SMTP, and cron runners.

```mermaid
graph TD
    %% Actors
    PublicVisitor([Public Visitor])
    Member([Normal Member])
    Admin([Squad Admin])
    SuperAdmin([Super Admin])

    %% Interfaces
    subgraph Frontend ["Frontend Client (React 19 + Vite @ Port 5173)"]
        PublicUI["Public Organization Pages (src/components/*)"]
        VerifyUI["Public Credential Verification (/verify/:ecellId)"]
        MemberDash["Member Dashboard (src/team-portal/pages/member/*)"]
        AdminDash["Admin Operations Center (src/team-portal/pages/admin/*)"]
        SuperAdminDash["Super Admin Control (src/team-portal/pages/admin/SuperAdminDashboard.jsx)"]
    end

    %% API Gateway
    subgraph Backend ["Backend API Service (Node.js + Express @ Port 5000)"]
        PublicRouter["Public Router (/api/public/*)"]
        AuthRouter["Auth Router (/api/auth/*)"]
        MemberRouter["Member Router (/api/member/*)"]
        AdminRouter["Admin Router (/api/admin/*)"]
        SuperAdminRouter["Super Admin Router (/api/superadmin/*)"]
        CRON["Scheduled Jobs (node-cron hourly)"]
    end

    %% Storage & External Services
    DB[("MongoDB (mongodb://localhost:27017)")]
    LocalStorage[("Local Uploads (/server/uploads)")]
    GCal["Google Calendar & Meet Service"]
    SMTP["Nodemailer / SMTP Transport"]

    %% Actor Connections
    PublicVisitor --> PublicUI
    PublicVisitor --> VerifyUI
    Member --> MemberDash
    Admin --> AdminDash
    SuperAdmin --> SuperAdminDash

    %% Frontend to Backend Connections
    PublicUI -- "Read Published Notices, Team Roster" --> PublicRouter
    VerifyUI -- "Fetch Authenticity Proof" --> PublicRouter
    MemberDash -- "Auth (JWT_SECRET_MEMBER)" --> AuthRouter
    MemberDash -- "Tasks, Deliverables, Calendar" --> MemberRouter
    AdminDash -- "Auth (JWT_SECRET_ADMIN)" --> AuthRouter
    AdminDash -- "Approvals, Tasks, Verification" --> AdminRouter
    SuperAdminDash -- "Auth (JWT_SECRET_SUPERADMIN)" --> AuthRouter
    SuperAdminDash -- "Squads, Roles, Audit Logs" --> SuperAdminRouter

    %% Backend to Storage & Services
    PublicRouter -- "Read Sanitized Data" --> DB
    AuthRouter -- "Verify / Hash Passwords" --> DB
    MemberRouter -- "Submit Deliverables" --> DB
    MemberRouter -- "Save Uploaded Files" --> LocalStorage
    AdminRouter -- "Vote on 3-Admin Consensus" --> DB
    AdminRouter -- "Generate Meet Links" --> GCal
    AdminRouter -- "Trigger Email Alerts" --> SMTP
    SuperAdminRouter -- "Enforce Admin >= 1 Rule" --> DB
    SuperAdminRouter -- "Immutable Audit Trails" --> DB

    %% Scheduled Jobs
    CRON -- "Auto-Expire Requests (> 7 Days)" --> DB
    CRON -- "Send Meeting Reminders" --> SMTP
```

---

## 2. Logic Workflows

### Workflow 1: 3-Tier Authentication & Token Namespaces

The system maintains three distinct token namespaces. A user can hold a role of `member`, `admin`, or `superadmin`.

```mermaid
sequenceDiagram
    participant User as Client App
    participant Auth as Express Auth Controller
    participant DB as MongoDB
    
    Note over User,DB: Member Authentication
    User->>Auth: POST /api/auth/login/member { email, password }
    Auth->>DB: User.findOne({ email, role: 'member' })
    DB-->>Auth: User Record
    Auth->>Auth: Verify bcrypt passwordHash & status === 'active'
    Auth-->>User: 200 OK + JWT (signed with JWT_SECRET_MEMBER)

    Note over User,DB: Admin Authentication
    User->>Auth: POST /api/auth/login/admin { email, password }
    Auth->>DB: User.findOne({ email, role: { $in: ['admin', 'superadmin'] } })
    DB-->>Auth: User Record
    Auth->>Auth: Verify bcrypt passwordHash & status === 'active'
    Auth-->>User: 200 OK + JWT (signed with JWT_SECRET_ADMIN)

    Note over User,DB: Super Admin Authentication
    User->>Auth: POST /api/auth/login/superadmin { email, password }
    Auth->>DB: User.findOne({ email, role: 'superadmin' })
    DB-->>Auth: User Record
    Auth->>Auth: Verify bcrypt passwordHash & status === 'active'
    Auth-->>User: 200 OK + JWT (signed with JWT_SECRET_SUPERADMIN)
```

- Each token namespace uses a dedicated secret key in `server/.env`.
- Cross-tier token usage is rejected by route guards (`requireMemberAuth`, `requireAdminAuth`, `requireSuperAdminAuth`).
- For default credentials and login URLs, refer to the [Default Credentials Guide](../pass%20word.md).

---

### Workflow 2: 3-Admin Approval Consensus Protocol

Crucial administrative actions require **consensus from 3 distinct Admins/Super Admins** before auto-executing:
1. `publish_notice` — Publishing a global notice to the public website.
2. `deactivate_member` — Deactivating a member (initiating immediately auto-deactivates the user).
3. `reactivate_member` — Reactivating a deactivated member.
4. `delete_member` — Soft-deleting a member record.

```mermaid
sequenceDiagram
    participant A1 as Admin 1 (Initiator)
    participant API as Express API
    participant DB as MongoDB
    participant A2 as Admin 2
    participant A3 as Admin 3
    
    %% Step 1: Initiation
    A1->>API: POST /api/admin/notices { title, body, attachment }
    API->>DB: Notice.create({ status: 'pending_approval' })
    API->>DB: ApprovalRequest.create({ actionType: 'publish_notice', requestedBy: A1._id, approvals: [A1._id] })
    API->>DB: AuditLog.create({ action: 'NOTICE_PUBLISH_REQUESTED', actor: A1._id })
    API-->>A1: 201 Created (1 of 3 Approvals Recorded)

    %% Step 2: Second Vote
    A2->>API: POST /api/admin/approvals/:id/vote { decision: 'approve' }
    API->>API: Verify A2._id not in approvals (No duplicate votes)
    API->>DB: ApprovalRequest.updateOne({ $push: { approvals: A2._id } })
    API->>DB: AuditLog.create({ action: 'APPROVAL_VOTE_CAST', actor: A2._id })
    API-->>A2: 200 OK (2 of 3 Approvals Recorded)

    %% Step 3: Third Vote & Automated Execution
    A3->>API: POST /api/admin/approvals/:id/vote { decision: 'approve' }
    API->>API: Verify A3._id not in approvals -> Approvals count reaches 3!
    API->>DB: ApprovalRequest.updateOne({ status: 'approved', executedAt: new Date() })
    API->>DB: Notice.updateOne({ _id: targetId }, { status: 'published', publishedAt: new Date() })
    API->>DB: AuditLog.create({ action: 'CONSENSUS_EXECUTED', details: { actionType: 'publish_notice' } })
    API-->>A3: 200 OK (Consensus Reached -> Notice Published to Public Site)
```

- **Duplicate Vote Prevention:** An Admin cannot vote twice on the same request.
- **Self-Approval Rules:** For member state changes (deactivation/reactivation/deletion), the target user cannot vote on their own request.
- **Expiration Policy:** Background cron checks hourly and marks requests older than 7 days as `expired`.

---

### Workflow 3: Member Onboarding & Verification Gate

```mermaid
sequenceDiagram
    participant M as Applicant
    participant API as Express API
    participant DB as MongoDB
    participant Admin as Squad Admin

    M->>API: POST /api/auth/signup { name, email, password, whyJoinUs, mobile, linkedin, instagram, photo? }
    API->>DB: User.create({ role: 'member', status: 'pending_verification' })
    API-->>M: 201 Created (Pending Verification)

    Note over M,Admin: Applicant tries to access Member Dashboard
    M->>API: GET /api/member/profile
    API-->>M: Profile data (status: 'pending_verification') -> Frontend redirects to Waiting Room

    Note over Admin,DB: Admin reviews application queue
    Admin->>API: GET /api/admin/members?status=pending_verification
    API-->>Admin: List of applicants (includes whyJoinUs essay and social links)
    Admin->>API: POST /api/admin/verify-member/:userId
    API->>DB: Generate unique E-Cell ID (e.g. EC-2026-0002)
    API->>DB: User.updateOne({ status: 'active', ecellId, verifiedBy: Admin._id, verifiedAt: new Date() })
    API->>DB: Notification.create({ user: userId, type: 'verification', message: 'Your account has been verified!' })
    API-->>Admin: 200 OK (Applicant Verified)

    Note over M: Applicant refreshes page -> Dashboard unlocked!
```

---

### Workflow 4: Public Credential QR Verification

Every verified member receives a dynamic **Digital ID Card** with a QR code encoded with:
`http://localhost:5173/verify/<ecellId>`

```mermaid
sequenceDiagram
    participant Scanner as Physical QR Scanner / Public Visitor
    participant Client as Public Verification UI
    participant API as Express API
    participant DB as MongoDB

    Scanner->>Client: Scan QR or navigate to /verify/:ecellId
    Client->>API: GET /api/public/verify/:ecellId
    API->>DB: User.findOne({ ecellId, status: 'active' }).populate('team')
    DB-->>API: User Record
    API->>API: Sanitize payload (Exclude passwordHash, mobile, whyJoinUs)
    API-->>Client: 200 OK { name, ecellId, role, teamName, profilePic, verifiedAt, isAuthentic: true }
    Client-->>Scanner: Display Authentic Verified Credential Badge
```

---

## 3. Data Models (Mongoose)

All data models reside in `server/models/` and utilize standard Mongoose schemas.

### 1. `User` ([`server/models/User.js`](../server/models/User.js))
```javascript
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['member', 'admin', 'superadmin'], default: 'member' },
    status: { 
      type: String, 
      enum: ['pending_verification', 'active', 'deactivated', 'deleted'], 
      default: 'pending_verification' 
    },
    ecellId: { type: String, unique: true, sparse: true },
    profilePic: { type: String, default: '' },
    profileComplete: { type: Boolean, default: false },
    mobile: { type: String, required: true, trim: true },
    linkedin: { type: String, required: true, trim: true },
    instagram: { type: String, required: true, trim: true },
    whyJoinUs: { type: String, required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date }
  },
  { timestamps: true }
);
```

### 2. `Team` ([`server/models/Team.js`](../server/models/Team.js))
```javascript
const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    admins: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      validate: {
        validator: function (val) {
          return Array.isArray(val) && val.length >= 1;
        },
        message: 'A team must have at least 1 Admin assigned to it.'
      }
    }
  },
  { timestamps: true }
);
```

### 3. `Task` ([`server/models/Task.js`](../server/models/Task.js))
```javascript
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { 
      type: String, 
      enum: ['pending', 'submitted', 'approved', 'rejected'], 
      default: 'pending' 
    },
    dueDate: { type: Date, required: true },
    submission: {
      link: { type: String, default: '' },
      file: { type: String, default: '' },
      notes: { type: String, default: '' },
      submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      submittedAt: { type: Date }
    }
  },
  { timestamps: true }
);
```

### 4. `Notice` ([`server/models/Notice.js`](../server/models/Notice.js))
```javascript
const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    attachment: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { 
      type: String, 
      enum: ['draft', 'pending_approval', 'published', 'rejected'], 
      default: 'draft' 
    },
    approvals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    publishedAt: { type: Date }
  },
  { timestamps: true }
);
```

### 5. `ApprovalRequest` ([`server/models/ApprovalRequest.js`](../server/models/ApprovalRequest.js))
```javascript
const approvalRequestSchema = new mongoose.Schema(
  {
    actionType: {
      type: String,
      enum: ['publish_notice', 'deactivate_member', 'reactivate_member', 'delete_member'],
      required: true
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'targetModel'
    },
    targetModel: {
      type: String,
      required: true,
      enum: ['Notice', 'User']
    },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approvals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    rejections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'expired'],
      default: 'pending'
    },
    reason: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from creation
    },
    executedAt: { type: Date }
  },
  { timestamps: true }
);
```

### 6. `Event` ([`server/models/Event.js`](../server/models/Event.js))
```javascript
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dateTime: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },
    googleCalendarEventId: { type: String, default: '' },
    meetLink: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' }
  },
  { timestamps: true }
);
```

### 7. `Notification` ([`server/models/Notification.js`](../server/models/Notification.js))
```javascript
const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['task', 'verification', 'approval', 'meeting', 'system'],
      default: 'system'
    },
    link: { type: String, default: '' },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);
```

### 8. `AuditLog` ([`server/models/AuditLog.js`](../server/models/AuditLog.js))
```javascript
const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  actorName: { type: String, default: 'System' },
  role: {
    type: String,
    enum: ['member', 'admin', 'superadmin', 'system'],
    default: 'system'
  },
  action: { type: String, required: true },
  targetType: {
    type: String,
    enum: ['User', 'Team', 'Task', 'Notice', 'ApprovalRequest', 'Event', 'System'],
    required: true
  },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: false },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  ip: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});
```

---

## 4. Actual Repository Directory Structure

The monorepo is structured with the React client at root and the Node.js Express service in `server/`:

```
E-Cell-Website/
├── public/                       # Static public assets and robots.txt
├── src/                          # Frontend source code
│   ├── assets/                   # Public site logos and graphics
│   ├── components/               # Pre-existing public site components (UNTOUCHED)
│   │   ├── About.jsx
│   │   ├── EarthCanvas.jsx
│   │   ├── Hero.jsx
│   │   ├── Navbar.jsx
│   │   └── ...
│   ├── team-portal/              # Complete Hidden Team Portal subsystem
│   │   ├── components/           # Digital ID Card, QR modal, stats widgets
│   │   ├── context/              # PortalAuthContext with role-scoped tokens
│   │   ├── layouts/              # PortalAuthLayout, PortalDashboardLayout
│   │   ├── pages/
│   │   │   ├── admin/            # AdminDashboard, Approvals, Deliverables, SuperAdmin
│   │   │   ├── auth/             # PortalLanding, MemberLogin, AdminLogin, MemberSignup
│   │   │   └── member/           # MemberDashboard, MemberTasks, MemberIDCard
│   │   ├── services/             # Axios API client with bearer token interceptors
│   │   └── index.jsx             # Portal route definitions
│   ├── App.jsx                   # Root router configuration (UNTOUCHED public site)
│   ├── index.css                 # Global CSS and Tailwind directives
│   └── main.jsx                  # React application entry point
│
├── server/                       # Express + MongoDB Backend API
│   ├── controllers/              # Business controllers (auth, member, admin, superadmin, public)
│   ├── middlewares/              # JWT auth guards (requireMemberAuth, requireAdminAuth, etc.)
│   ├── models/                   # 8 Mongoose ODM schemas
│   ├── routes/                   # Express routes (auth, member, admin, superadmin, public)
│   ├── services/                 # Google Calendar / Meet integration & Nodemailer SMTP
│   ├── utils/                    # Cron jobs, token signing, seed helpers
│   ├── uploads/                  # Local storage for avatars and deliverable submissions
│   ├── test_flow.js              # 10-step automated end-to-end integration test runner
│   ├── index.js                  # Server entry point and database connection
│   ├── .env                      # Environment configuration
│   └── package.json
│
├── docs/                         # Comprehensive engineering documentation
│   ├── README.md                 # Documentation suite index & API contracts
│   ├── architecture.md           # System architecture, DFDs, and data models (this file)
│   ├── coding-guidelines.md      # Coding conventions and zero-touch rules
│   ├── roadmap.md                # Completed milestones and future phases
│   └── CONTRIBUTING.md           # Developer workflow and PR checklist
│
├── pass word.md                  # Default credentials for Super Admin, Admin, and Member
├── README.md                     # Project master documentation
└── package.json                  # Frontend dependencies and Vite build scripts
```

---

## 5. Related Documentation Links

- 🔑 **[Default Passwords & Access Guide](../pass%20word.md)**
- 📋 **[Engineering README & API Catalog](./README.md)**
- 📐 **[Coding Guidelines & Standards](./coding-guidelines.md)**
- 🧭 **[Engineering Roadmap](./roadmap.md)**
- 🤝 **[Contributing Standards](./CONTRIBUTING.md)**
