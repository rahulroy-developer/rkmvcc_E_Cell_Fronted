# API Routes

## Authentication Endpoints (`/api/auth`)
- `POST /register`: Register a new member.
- `POST /login/member`: Member login.
- `POST /login/admin`: Admin login.
- `POST /login/superadmin`: Super Admin login.

## Profile Endpoints (`/api/profile`)
- `GET /me`: Get logged in user profile.
- `PUT /update`: Update profile.
- `PUT /avatar`: Update avatar.
- `GET /id-card`: Generate digital ID card payload.

## Admin Endpoints (`/api/admin`)
- Various admin endpoints handling quorum-based approvals.

## Public Endpoints
- Handled via React Router on the frontend (`src/pages/*`).
- Portal Routes are under `/team-portal/*`.
