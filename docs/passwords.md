# Default Portal Credentials

> [!CAUTION]
> **Production Security Warning**: Change all passwords & JWT secrets in production.

## 1. Credentials
| Role | Email / Username | Password | Login Link |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@ecell.org` | `SuperAdmin@2026` | [/portal-e7a9b3f1c5d2/login/superadmin](http://localhost:5173/portal-e7a9b3f1c5d2/login/superadmin) |
| **Admin** | `priya.admin@ecell.org` | `Password@123` | [/portal-e7a9b3f1c5d2/login/admin](http://localhost:5173/portal-e7a9b3f1c5d2/login/admin) |
| **Admin** | `rohan.admin@ecell.org` | `Password@123` | [/portal-e7a9b3f1c5d2/login/admin](http://localhost:5173/portal-e7a9b3f1c5d2/login/admin) |
| **Admin** | `kabir.admin@ecell.org` | `Password@123` | [/portal-e7a9b3f1c5d2/login/admin](http://localhost:5173/portal-e7a9b3f1c5d2/login/admin) |
| **Member** | `aritra@rkmvcc.ac.in` | `Password@123` | [/portal-e7a9b3f1c5d2/login/member](http://localhost:5173/portal-e7a9b3f1c5d2/login/member) |

## 2. Role Permissions
- **Super Admin**: Full oversight, team building, role promotions, audit logs.
- **Admin**: Verify apps, assign tasks, review submissions, draft notices, calendar scheduling.
- **Member**: View tasks, submit deliverables, access 3D Digital ID, join Meet sessions.

## 3. Public QR Verification
- **URL Pattern:** `http://localhost:5173/verify/<ecellId>`
- **Example Super Admin:** [EC-SUPER-001](http://localhost:5173/verify/EC-SUPER-001) | **Member:** [EC-2026-0002](http://localhost:5173/verify/EC-2026-0002)

## 4. Test Accounts Seed
`cd server && npm run test:flow`

## 5. Docs
[Master Project](./README.md) \| [Engineering Suite](./docs/README.md) \| [Architecture](./docs/architecture.md) \| [Coding Guidelines](./docs/coding-guidelines.md) \| [Roadmap](./docs/roadmap.md) \| [Contributing](./docs/CONTRIBUTING.md)
