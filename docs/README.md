# E-Cell Web Portal

A full-stack web application built for the college Entrepreneurship Cell (E-Cell) using the MERN stack (MongoDB, Express, React, Node.js). 

This portal serves as both a public-facing website for showcasing events, notices, and the core team, as well as a private, secure dashboard for E-Cell members to manage tasks, schedules, and team operations.

## Features

- **Public Site:** Read-only access to notices, upcoming events, and the public core team directory.
- **Three-Tier Auth:** Independent authentication flows for Normal Members, Admins, and Super Admins using JWT token namespaces.
- **Mandatory Onboarding:** Members must complete their profile and get verified before accessing the dashboard.
- **Dynamic Digital ID Card:** Auto-generated ID cards for verified members, featuring a QR code for authenticity verification.
- **3-Admin Consensus Approval System:** Crucial actions (publishing notices, deactivating/deleting members) require explicit approval from at least 3 distinct Admins or Super Admins.
- **Task & Schedule Management:** Assign tasks, submit work, and automatically generate Google Meet links for meetings via Google Calendar API.
- **Automated Notifications:** In-app notifications and scheduled email reminders (Nodemailer + node-cron) for deadlines and meetings.

## Tech Stack

### Frontend
- React (Vite)
- React Router
- Context API (or Redux Toolkit) for state management
- Axios for API requests

### Backend
- Node.js & Express
- MongoDB with Mongoose
- `jsonwebtoken` for authentication
- `nodemailer` for SMTP emails
- `googleapis` for Google Calendar integration
- `qrcode` for Digital ID generation
- `node-cron` for scheduled jobs (reminders, approval expiry)
- `multer` for local file storage (`/uploads`)

## Documentation

- [Architecture & Data Models](./architecture.md)
- [Project Roadmap](./roadmap.md)
- [Contributing Guidelines](./CONTRIBUTING.md)
- [Coding Guidelines](./coding-guidelines.md)