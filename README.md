# E-Cell RKMVCC Official Website & Team Portal

The official digital presence and team management portal for the Entrepreneurship Cell at Ramakrishna Mission Vivekananda Centenary College (RKMVCC).

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v3, Shadcn/UI, Framer Motion, GSAP, Three.js (for the 3D Earth)
- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens) with discrete secrets for Member, Admin, and Super Admin roles
- **Storage**: Local file storage (with Cloudinary support as optional)

## Project Architecture

### 1. The Public Website

The public website (`src/components`) serves as the digital front door for the E-Cell. It is a single-page scrolling application with a 3D interactive Earth hero section.

- **Styling**: Hardcoded obsidian/space-themed colors
- **Routing**: Uses smooth scrolling and intersection observers

### 2. The Internal Team Portal

The Team Portal (`src/team-portal`) is a secure, role-based dashboard for E-Cell members to manage tasks, verify digital IDs, and enforce administrative governance. 

#### Portal Features & File Logic

- **Bento Grids & UI Animations**: The dashboards use modern UI elements such as `MagicBento` and `GlareHover` integrated with GSAP to provide an interactive and responsive premium experience.

- **Authentication Context (`PortalAuthContext.jsx`)**:
  - Manages JWTs, decodes roles, and handles active user state
  - Dynamically switches the global theme by applying `theme-light`, `theme-monochrome`, etc., to the `<html>` tag
- **Theme Engine (`src/index.css`)**:
  - Uses CSS custom variables scoped to `.portal-root` to define colors for Default (Dark), Light, Monochrome, and Negative themes
  - Hardcoded Tailwind utilities inside the portal are stripped via `grayscale(1)` filters on Monochrome/Negative modes to enforce strict black & white
- **Role-Based Access (`ProtectedRoute.jsx`)**:
  - Restricts dashboard sections based on `member`, `admin`, and `superadmin`

### 3. Backend Governance & 3-Admin Quorum

The backend (`server/`) is designed with high-security governance protocols.

- **3-Admin Consensus Quorum (`server/controllers/adminController.js`)**:
  - Actions like deleting a member, publishing a notice, or reactivating an account require exactly **3 distinct Admin approvals**
  - The system utilizes the `ApprovalRequest` model to track votes over a 7-day period
- **Super Admin Supreme Override**:
  - The Super Admin role acts as an executive override. A single "Approve" or "Reject" vote from a Super Admin immediately executes the request, bypassing the 3-vote quorum
  - Super Admins are also implicitly verified, meaning they skip the standard profile review phase for generating Digital ID Cards (`profileController.js`)
- **File Uploads (`server/middleware/uploadMiddleware.js`)**:
  - All file uploads (profile pictures, task submissions, notice attachments) are stored locally in `server/uploads/`
  - Cloudinary integration is available as optional configuration

## Local Development Setup

### Prerequisites

- Node.js v18+
- MongoDB instance (Local or Atlas)

### 1. Environment Variables

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ecell_portal
CLIENT_URL=http://localhost:5173

# Authentication Secrets
JWT_SECRET_MEMBER=ecell_member_secret
JWT_SECRET_ADMIN=ecell_admin_secret
JWT_SECRET_SUPERADMIN=ecell_superadmin_secret

# Optional: Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Google Calendar Integration
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REFRESH_TOKEN=your_refresh_token

# Optional: Email (SMTP)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_user
SMTP_PASS=your_pass
EMAIL_FROM="ECell RKMVCC" <no-reply@ecell-rkmvcc.org>
```

### 2. Running the Application

Open two terminals.

**Terminal 1 (Backend):**

```bash
cd server
npm install
npm start
```

**Terminal 2 (Frontend):**

```bash
npm install
npm run dev
```

### 3. Default Credentials

If running on an empty database, the backend will automatically seed a default Super Admin account upon startup:

- **Email**: `superadmin@ecell.org`
- **Password**: `SuperAdmin@2026`

Additional test accounts are created when running the integration test suite:

```bash
cd server && npm run test:flow
```

## Developer Documentation

### Directory Structure

```
E-Cell-Website/
├── docs/                   # Developer documentation
├── public/                 # Static public assets
├── server/                 # Express.js Backend
│   ├── config/             # Database connection, Google Calendar setup
│   ├── controllers/        # Business logic for API endpoints
│   ├── jobs/               # Background cron jobs (e.g. status rotation)
│   ├── middleware/         # Auth verification, rate limiting, upload logic
│   ├── models/             # Mongoose schemas (User, Task, Notice, ApprovalRequest, etc.)
│   ├── routes/             # API routing definitions
│   ├── scripts/            # Database seeding scripts
│   ├── uploads/            # Local file storage (gitignored)
│   └── utils/              # Helper functions (ID generation, audit logger, mailer)
└── src/                    # React Vite Frontend
    ├── components/         # Public website components
    ├── team-portal/        # Internal Team Portal application
    │   ├── components/     # UI components (Digital ID Card, ProtectedRoute)
    │   ├── context/        # PortalAuthContext with role-scoped tokens
    │   ├── layouts/        # PortalAuthLayout, PortalDashboardLayout
    │   ├── pages/          # Portal views (Admin, SuperAdmin, Member, Shared)
    │   └── services/       # Axios API client with bearer token interceptors
    ├── App.jsx             # Root router configuration (public site)
    ├── index.css           # Global CSS and Tailwind directives
    └── main.jsx            # React application entry point
```

### Theming Architecture

The application handles theming in two entirely different ways depending on the environment:

1. **Public Website (`src/components`)**:
   - Uses hardcoded Tailwind classes
   - Fixed to a dark, space-themed aesthetic to match the 3D Earth hero

2. **Team Portal (`src/team-portal`)**:
   - Driven by CSS custom variables in `src/index.css`
   - The user selects a theme (Default/Dark, Light, Monochrome, Negative) which maps to a class on the `<html>` element (`.theme-light`, `.theme-monochrome`, etc.)
   - The portal elements are wrapped in a `.portal-root` class
   - **Monochrome & Negative Logic**: To force these themes without rewriting every gradient in the app, `index.css` applies a `grayscale(1)` filter to `.portal-root`. It also aggressively overrides any elements containing `bg-gradient` to strip out muddy background colors that result from grayscaling gradients.

### Authentication & Role Elevation

- **Authentication**: JWT based. Each role (Member, Admin, Super Admin) signs its tokens with a *different* secret key
- **Middleware (`server/middleware/authMiddleware.js`)**: Decodes the JWT using a cascading fallback (tries Member, then Admin, then Super Admin) to accurately authorize endpoints

### 3-Admin Quorum (Governance)

To prevent unilateral malicious actions, critical operations (deleting a member, publishing a notice, changing roles) are locked behind a consensus mechanism.

1. An admin initiates an action. It creates an `ApprovalRequest` document.
2. The request enters a `pending` state and requires exactly 3 "Approve" votes from 3 *distinct* admins within 7 days.
3. If it reaches 3 votes, the original target action is executed automatically.
4. **Super Admin Bypass**: A Super Admin is supreme. If they vote "Approve" or "Reject", the requirement for 3 votes is immediately overridden and the action executes instantly. See `voteOnApprovalRequest` in `server/controllers/adminController.js`.

### File Uploads

File uploads are handled by `multer` in `server/middleware/uploadMiddleware.js`:

- **Avatars**: Stored in `server/uploads/`, restricted to images (JPEG, PNG, WebP), max 5MB
- **Documents**: Stored in `server/uploads/`, configured to allow PDFs, DOCX, PPTX, ZIP, and images, max 15MB
- **Cloudinary**: Optional integration available via `multer-storage-cloudinary` when credentials are provided

### ID Card Generation

Digital ID cards are generated via `server/controllers/profileController.js` (for all roles) and `server/controllers/memberController.js` (for members):

- Generates a QR code payload embedding the user's verification URL
- The API blocks unverified normal members from generating a card
- Super Admins bypass this block automatically, and their profile is "auto-healed" if they are missing an `ecellId`

## Testing

Run the automated integration test suite:

```bash
cd server && npm run test:flow
```

This executes 10 end-to-end integration scenarios covering auth tiers, consensus approvals, team governance, and submissions.

## Related Documentation

- 🔑 **[Default Passwords & Access Guide](docs/passwords.md)**
- 📖 **[System Architecture & Data Models](docs/architecture.md)**
- 📋 **[Engineering README & API Catalog](docs/README.md)**
- 📐 **[Coding Guidelines & Standards](docs/coding-guidelines.md)**
- 🧭 **[Engineering Roadmap](docs/roadmap.md)**
- 🤝 **[Contributing Standards](docs/CONTRIBUTING.md)**
