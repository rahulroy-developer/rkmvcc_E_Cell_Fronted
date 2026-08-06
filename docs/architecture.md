# Architecture & Data Models

## Folder Structure

The project is structured into a `client/` (Frontend) and `server/` (Backend) directory.

```
E-Cell-Website/
├── client/                     # React (Vite) frontend
│   ├── src/
│   │   ├── assets/             # Images, static files
│   │   ├── components/         # Reusable UI components (e.g., ID Card, Navbar)
│   │   ├── context/            # React Context (Auth state, UI state)
│   │   ├── pages/              # Route components (Home, Dashboards, Verify)
│   │   ├── services/           # Axios API calls
│   │   └── utils/              # Helper functions (date formatting, etc.)
│   └── package.json
│
├── server/                     # Node.js + Express backend
│   ├── src/
│   │   ├── controllers/        # Route logic
│   │   ├── middlewares/        # Auth guards (verifyMember, verifyAdmin, etc.), RBAC
│   │   ├── models/             # Mongoose schemas
│   │   ├── routes/             # API routes definition
│   │   ├── services/           # External API integrations (Google Calendar, Nodemailer)
│   │   ├── utils/              # Utilities (QR generator, Cron jobs)
│   │   └── index.js            # Entry point
│   ├── uploads/                # Local storage for profile pics/attachments
│   └── package.json
└── docs/                       # Project documentation
```

## Authentication Flow (3-Tier Auth)

We have three distinct token namespaces. A user can hold a role of `member`, `admin`, or `superadmin`.

1. **Member Login** (`/api/auth/member/login`): Signs a JWT with member scopes.
2. **Admin Login** (`/api/auth/admin/login`): Signs a JWT with admin scopes.
3. **Super Admin Login** (`/api/auth/superadmin/login`): Signs a JWT with superadmin scopes.

Even if a user is promoted to Admin, they must log in through the Admin portal to receive an Admin-scoped token. The backend middlewares (`requireMemberAuth`, `requireAdminAuth`, `requireSuperAdminAuth`) explicitly check the role embedded in the JWT payload.

## Approval Workflow State Machine

Any action requiring consensus (Publish Notice, Deactivate/Reactivate/Delete Member) follows this flow:

1. **Action Initiated**: An Admin creates an `ApprovalRequest`.
   - The status is `pending`.
   - The initiator is recorded. (If self-approval is restricted, they cannot vote).
2. **Voting**: Other Admins/Super Admins vote by hitting the approval endpoint.
   - The `approvals` array is updated.
   - Duplicate votes are blocked.
3. **Execution threshold met**: Once `approvals.length === 3`, the request status changes to `approved`, and the target action is executed automatically by the backend.
4. **Expiry**: A cron job runs daily to find `pending` requests older than 7 days, marking them as `expired`.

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
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] // Must validate >= 1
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
  attachment: { type: String }, // Path to file
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['draft', 'pending_approval', 'published', 'rejected'], default: 'draft' },
  approvals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Array of Admin IDs
  createdAt: Date
}
```

### `Event`
```javascript
{
  title: { type: String, required: true },
  description: { type: String },
  dateTime: { type: Date, required: true },
  googleCalendarEventId: { type: String },
  meetLink: { type: String },
  createdAt: Date
}
```

### `ApprovalRequest`
```javascript
{
  actionType: { type: String, enum: ['publish_notice', 'deactivate_member', 'reactivate_member', 'delete_member'] },
  targetId: { type: mongoose.Schema.Types.ObjectId }, // ID of the Notice or User being acted on
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'expired'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date } // e.g., createdAt + 7 days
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
