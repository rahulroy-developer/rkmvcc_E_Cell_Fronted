# E-Cell RKMVCC - Developer Documentation

This document serves as a deep dive into the E-Cell RKMVCC digital platform, detailing the architecture, design choices, and core logic for future maintainers.

## Directory Structure

```text
E-Cell-Website/
├── docs/                   # Developer documentation
├── server/                 # Express.js Backend
│   ├── config/             # Database connection setup
│   ├── controllers/        # Business logic for API endpoints
│   ├── jobs/               # Background cron jobs (e.g. status rotation)
│   ├── middleware/         # Auth verification and Cloudinary upload logic
│   ├── models/             # Mongoose schemas (User, Task, Notice, ApprovalRequest)
│   ├── routes/             # API routing definitions
│   └── utils/              # Helper functions (ID generation, etc.)
└── src/                    # React Vite Frontend
    ├── components/         # Public website components
    ├── pages/              # Public website pages
    └── team-portal/        # Internal Team Portal application
        ├── components/     # UI components (Shadcn) scoped to the portal
        ├── layouts/        # Dashboard layouts per role
        └── pages/          # Portal views (Admin, SuperAdmin, Member)
```

## Theming Architecture

The application handles theming in two entirely different ways depending on the environment:

1. **Public Website (`src/components`, `src/pages`)**:
   - Uses hardcoded Tailwind classes.
   - Fixed to a dark, space-themed aesthetic to match the 3D Earth hero.

2. **Team Portal (`src/team-portal`)**:
   - Driven by CSS custom variables in `src/index.css`.
   - The user selects a theme (Default/Dark, Light, Monochrome, Negative) which maps to a class on the `<html>` element (`.theme-light`, `.theme-monochrome`, etc.).
   - The portal elements are wrapped in a `.portal-root` class.
   - **Monochrome & Negative Logic**: To force these themes without rewriting every gradient in the app, `index.css` applies a `grayscale(1)` filter to `.portal-root`. It also aggressively overrides any elements containing `bg-gradient` to strip out muddy background colors that result from grayscaling gradients.

## Authentication & Role Elevation

- **Authentication**: JWT based. Each role (Member, Admin, Super Admin) signs its tokens with a *different* secret key.
- **Middleware (`server/middleware/authMiddleware.js`)**: Decodes the JWT using a cascading fallback (tries Member, then Admin, then Super Admin) to accurately authorize endpoints.

## 3-Admin Quorum (Governance)

To prevent unilateral malicious actions, critical operations (deleting a member, publishing a notice, changing roles) are locked behind a consensus mechanism.

1. An admin initiates an action. It creates an `ApprovalRequest` document.
2. The request enters a `pending` state and requires exactly 3 "Approve" votes from 3 *distinct* admins within 7 days.
3. If it reaches 3 votes, the original target action is executed automatically.
4. **Super Admin Bypass**: A Super Admin is supreme. If they vote "Approve" or "Reject", the requirement for 3 votes is immediately overridden and the action executes instantly. See `voteOnApprovalRequest` in `server/controllers/adminController.js`.

## Cloudinary Uploads

File uploads are handled by `multer-storage-cloudinary` in `server/middleware/uploadMiddleware.js`.
- **Avatars**: Uploaded to the `ecell_avatars` folder, restricted to images, and automatically cropped/resized.
- **Documents**: Uploaded to the `ecell_docs` folder, configured to automatically detect the file type (`resource_type: 'auto'`) to allow PDFs, DOCX, and Zips.
- The Cloudinary secure URL is automatically saved to the MongoDB document (e.g., `user.profilePic = req.file.path`).

## ID Card Generation

Digital ID cards are generated via `server/controllers/profileController.js`.
- Generates a QR code payload embedding the user's verification URL.
- The API blocks unverified normal members from generating a card.
- Super Admins bypass this block automatically, and their profile is "auto-healed" if they are missing an `ecellId`.