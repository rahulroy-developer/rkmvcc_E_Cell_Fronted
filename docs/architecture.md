# Architecture & Data Models

This document outlines the overarching system architecture, logic workflows, data models, and directory structure for the E-Cell Web Portal.

## Overall System Architecture

This section provides a high-level overview of the entire E-Cell Web Portal architecture, including all actors, services, and external integrations.

### System-Wide Data Flow Diagram (DFD)

The diagram below maps how different actors interact with the React Frontend, which communicates with the Express Backend. The Backend then interfaces with various external APIs and the MongoDB database.

```mermaid
graph TD
    %% Actors
    PublicVisitor([Public Visitor])
    Member([Member])
    Admin([Admin])
    SuperAdmin([Super Admin])

    %% Interfaces
    subgraph Frontend [Client / React App]
        PublicUI[Public Pages]
        MemberDash[Member Dashboard]
        AdminDash[Admin/SuperAdmin Dashboard]
    end

    %% API Gateway
    subgraph Backend [Server / Node + Express]
        AuthRouter[Auth Service]
        AppRouter[Application Core Logic]
        WSServer[WebSocket Server]
        CRON[Node-Cron Scheduled Jobs]
    end

    %% Storage & External Services
    DB[(MongoDB)]
    GCal[Google Calendar API]
    SMTP[Nodemailer / SMTP]
    CloudStorage[(Multicloud Storage)]

    %% Actor Connections
    PublicVisitor --> PublicUI
    Member --> MemberDash
    Admin --> AdminDash
    SuperAdmin --> AdminDash

    %% Frontend to Backend Connections
    PublicUI -- "Read Public Data" --> AppRouter
    MemberDash -- "Tasks, Uploads, WS" --> AuthRouter
    MemberDash --> AppRouter
    AdminDash -- "Manage Approvals, Teams" --> AuthRouter
    AdminDash --> AppRouter
    MemberDash -. "Real-Time Chat" .-> WSServer
    AdminDash -. "Real-Time Chat" .-> WSServer

    %% Backend to External Connections
    AuthRouter -- "Verify / Sign JWT" --> DB
    AppRouter -- "CRUD Operations" --> DB
    AppRouter -- "Schedule Events" --> GCal
    AppRouter -- "Send Alerts" --> SMTP
    AppRouter -- "Store/Fetch Attachments" --> CloudStorage
    WSServer -- "Store Messages" --> DB
    
    %% Scheduled Jobs
    CRON -- "Check Deadlines / Expirations" --> DB
    CRON -- "Trigger Reminders" --> SMTP
```

## Logic Workflows

### 1. Authentication Flow (3-Tier Auth)

The system maintains three distinct token namespaces. A user can hold a role of `member`, `admin`, or `superadmin`.

1. **Member Login** (`/api/auth/member/login`): Signs a JWT with member scopes.
2. **Admin Login** (`/api/auth/admin/login`): Signs a JWT with admin scopes.
3. **Super Admin Login** (`/api/auth/superadmin/login`): Signs a JWT with superadmin scopes.

Role elevation requires re-authentication. For instance, if a user is promoted to Admin, they must log in through the Admin portal to receive an Admin-scoped token. The backend middlewares (`requireMemberAuth`, `requireAdminAuth`, `requireSuperAdminAuth`) explicitly check the role embedded in the JWT payload.

### 2. Core Logic Architecture: 3-Admin Consensus Workflow

The most critical logic flow in the system is the 3-Admin Approval Consensus. Crucial state mutations (like publishing a global notice or deactivating a member) require three independent Admin/Super Admin votes before execution.

```mermaid
sequenceDiagram
    participant A1 as Admin 1 (Initiator)
    participant API as Express API
    participant DB as MongoDB
    participant A2 as Admin 2
    participant A3 as Admin 3
    
    %% Initiation
    A1->>API: POST /api/notices/publish (with Token)
    API->>API: Validate Token & Role
    API->>DB: Create Notice (status: 'pending_approval')
    API->>DB: Create ApprovalRequest (action: 'publish_notice')
    DB-->>API: Success
    API-->>A1: 201 Request Created, Pending Approvals
    
    %% Voting Process
    A2->>API: GET /api/approvals/pending
    API-->>A2: Returns List of Requests
    A2->>API: POST /api/approvals/:id/vote
    API->>DB: Add Admin 2 to 'approvals' array
    
    A3->>API: POST /api/approvals/:id/vote
    API->>DB: Add Admin 3 to 'approvals' array
    
    %% Execution Trigger
    API->>API: Check Threshold: approvals.length >= 3?
    API->>DB: Update ApprovalRequest (status: 'approved')
    API->>DB: Execute Target Action -> Update Notice (status: 'published')
    
    %% Notification
    API->>DB: Create Notification for Initiator
    DB-->>API: Success
    API-->>A3: 200 Vote Recorded & Action Executed
```

### 3. Team Chat & Multicloud Architecture

The team chat feature enables real-time messaging within partitioned `Team`s, supporting multicloud document uploads (e.g., AWS S3, Google Cloud Storage).

#### Data Flow Diagram (DFD)

The following diagram illustrates the flow of a chat message containing a document upload:

```mermaid
graph TD
    Client[Client App]
    API[API Gateway / Express Server]
    WS[WebSocket Server / Socket.io]
    DB[(MongoDB)]
    CloudStorage[(Multicloud Storage)]

    Client -- "1. Request Presigned Upload URL" --> API
    API -- "2. Returns Presigned URL" --> Client
    Client -- "3. Direct Upload File" --> CloudStorage
    CloudStorage -. "4. Returns Public/Accessible URL" .-> Client
    Client -- "5. Emit 'new_message' via WS (with URL)" --> WS
    WS -- "6. Validate & Save Message" --> DB
    WS -- "7. Broadcast 'new_message'" --> Client2[Other Team Members]
```

#### Logic Architecture (Sequence Flow)

This sequence outlines the process of sending a message with a document attachment. 

```mermaid
sequenceDiagram
    participant C as Client (User A)
    participant S as Express Backend
    participant WS as WebSocket Server
    participant MC as Multicloud Provider
    participant DB as MongoDB
    participant CB as Client (User B)

    %% WebSocket Connection Phase
    C->>WS: Connect(Auth Token, TeamRoomID)
    CB->>WS: Connect(Auth Token, TeamRoomID)
    
    %% Document Upload Phase
    C->>S: GET /api/upload/presigned-url
    S->>S: Validate Token & Team Access
    S-->>C: Return Presigned URL (AWS S3/GCP/etc.)
    C->>MC: PUT / POST File with Presigned URL
    MC-->>C: 200 OK (File Uploaded)
    
    %% Messaging Phase
    C->>WS: emit('send_message', { teamId, content: "file.pdf", attachmentUrl, messageType: "document" })
    WS->>S: Verify Payload
    S->>DB: Save Message Document
    DB-->>S: Success
    WS-->>CB: emit('new_message', { message object })
    WS-->>C: emit('message_sent', { message object })
```

## Data Models (Mongoose)

### `User`
```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['member', 'admin', 'superadmin'], default: 'member' },
  status: { type: String, enum: ['pending_verification', 'active', 'deactivated', 'deleted'], default: 'pending_verification' },
  profileComplete: { type: Boolean, default: false },
  profilePic: { type: String }, // URL or local path
  linkedin: { type: String },
  instagram: { type: String },
  mobile: { type: String },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: Date,
  updatedAt: Date
}
```

### `Team`
```javascript
{
  name: { type: String, required: true },
  description: { type: String },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] // Enforced via application logic to be >= 1
}
```

### `Task`
```javascript
{
  title: { type: String, required: true },
  description: { type: String },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['pending', 'submitted', 'approved'], default: 'pending' },
  submissionLink: { type: String },
  dueDate: { type: Date },
  createdAt: Date
}
```

### `Notice`
```javascript
{
  title: { type: String, required: true },
  body: { type: String, required: true },
  attachment: { type: String }, // Cloud storage URL or local path
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['draft', 'pending_approval', 'published', 'rejected'], default: 'draft' },
  approvals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Array of Admin IDs
  createdAt: Date
}
```

### `ApprovalRequest`
```javascript
{
  actionType: { type: String, enum: ['publish_notice', 'deactivate_member', 'reactivate_member', 'delete_member'] },
  targetId: { type: mongoose.Schema.Types.ObjectId }, // Reference to the target entity (e.g., Notice, User)
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'expired'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date } // e.g., createdAt + 7 days
}
```

### `Message`
```javascript
{
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  messageType: { type: String, enum: ['text', 'document', 'image'], default: 'text' },
  content: { type: String }, // Text payload or document filename
  attachmentUrl: { type: String }, // Multicloud storage URL
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
}
```

### `Notification`
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  message: { type: String, required: true },
  type: { type: String }, // e.g., 'task_assigned', 'verification_status', 'meeting_reminder'
  read: { type: Boolean, default: false },
  createdAt: Date
}
```

## Folder Structure

The repository enforces a strict separation of concerns, structured into a `client/` (Frontend) and `server/` (Backend) directory.

```
E-Cell-Website/
├── client/                     # React (Vite) frontend application
│   ├── src/
│   │   ├── assets/             # Static binary files and images
│   │   ├── components/         # Reusable UI components (e.g., ID Card, Modals)
│   │   ├── context/            # React Context providers (Auth state, Global UI state)
│   │   ├── pages/              # View layer routing components
│   │   ├── services/           # Abstraction layer for Axios HTTP requests
│   │   └── utils/              # Pure utility functions
│   └── package.json
│
├── server/                     # Node.js + Express backend service
│   ├── src/
│   │   ├── controllers/        # Request handling and HTTP response mapping
│   │   ├── middlewares/        # Express middleware (Auth guards, RBAC checking)
│   │   ├── models/             # Mongoose ODM schemas
│   │   ├── routes/             # API endpoint definitions
│   │   ├── services/           # External integration logic (Google APIs, SMTP, Multicloud)
│   │   ├── utils/              # Pure utilities and Cron job runners
│   │   └── index.js            # Server entry point and bootstrapping
│   ├── uploads/                # Ephemeral local storage (if cloud storage is unavailable)
│   └── package.json
└── docs/                       # Comprehensive engineering documentation
```
