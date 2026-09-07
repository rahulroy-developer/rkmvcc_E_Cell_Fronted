# E-Cell RKMVCC Official Website & Team Portal

The official digital presence and team management portal for the Entrepreneurship Cell at Ramakrishna Mission Vivekananda Centenary College (RKMVCC).

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS v3, Shadcn/UI (New York style), Framer Motion, Three.js (for the 3D Earth)
- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens) with discrete secrets for Member, Admin, and Super Admin roles.
- **Storage**: Cloudinary (for avatars and document attachments)

## Project Architecture

### 1. The Public Website
The public website (`src/pages`) serves as the digital front door for the E-Cell. It is a single-page scrolling application with a 3D interactive Earth hero section.
- **Styling**: Hardcoded obsidian/space-themed colors.
- **Routing**: Uses smooth scrolling and intersection observers.

### 2. The Internal Team Portal
The Team Portal (`src/team-portal`) is a secure, role-based dashboard for E-Cell members to manage tasks, verify digital IDs, and enforce administrative governance.

#### Portal Features & File Logic
- **Authentication Context (`PortalAuthContext.jsx`)**: 
  - Manages JWTs, decodes roles, and handles active user state.
  - Dynamically switches the global theme by applying `theme-light`, `theme-monochrome`, etc., to the `<html>` tag.
- **Theme Engine (`src/index.css`)**: 
  - Uses CSS custom variables scoped to `.portal-root` to define colors for Default (Dark), Light, Monochrome, and Negative themes.
  - Hardcoded Tailwind utilities inside the portal are stripped via `grayscale(1)` filters on Monochrome/Negative modes to enforce strict black & white.
- **Role-Based Access (`ProtectedRoute.jsx`)**: 
  - Restricts dashboard sections based on `member`, `admin`, and `superadmin`.

### 3. Backend Governance & 3-Admin Quorum
The backend (`server/`) is designed with high-security governance protocols.

- **3-Admin Consensus Quorum (`server/controllers/adminController.js`)**: 
  - Actions like deleting a member, publishing a notice, or reactivating an account require exactly **3 distinct Admin approvals**. 
  - The system utilizes the `ApprovalRequest` model to track votes over a 7-day period.
- **Super Admin Supreme Override**: 
  - The Super Admin role acts as an executive override. A single "Approve" or "Reject" vote from a Super Admin immediately executes the request, bypassing the 3-vote quorum.
  - Super Admins are also implicitly verified, meaning they skip the standard profile review phase for generating Digital ID Cards (`profileController.js`).
- **Cloudinary Integration (`server/middleware/uploadMiddleware.js`)**: 
  - All file uploads (profile pictures, task submissions, notice attachments) are streamed directly to Cloudinary using `multer-storage-cloudinary`, preventing local server bloat and ensuring CDN delivery.

## Local Development Setup

### Prerequisites
- Node.js v24+
- MongoDB instance (Local or Atlas)
- Cloudinary Account

### 1. Environment Variables
Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecell-db
CLIENT_URL=http://localhost:5173

# Authentication Secrets
JWT_SECRET_MEMBER=ecell_member_secret
JWT_SECRET_ADMIN=ecell_admin_secret
JWT_SECRET_SUPERADMIN=ecell_superadmin_secret

# Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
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
