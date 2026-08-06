# 🛠️ Coding Guidelines

This document outlines the standard coding practices and conventions for the E-Cell Web Portal codebase (MERN stack). All contributors must follow these rules to maintain consistency, readability, and high code quality.

---

## Naming Conventions

Consistency in naming reduces cognitive load. We use specific cases depending on the architectural element.

### `PascalCase`
*   **React Components:** All UI component files and declarations (e.g., `ProfileCard.jsx`, `Dashboard.jsx`).
*   **Classes and Types:** All class names (e.g., `class MailService`).

### `camelCase`
*   **Variables & Constants:** All local variables, objects, and configurations (e.g., `const approvalThreshold = 3`).
*   **Functions & Methods:** All helper functions, controllers, and class methods (e.g., `function verifyAdmin()`).
*   **Mongoose Models/Schemas:** Variables holding models (e.g., `const User = mongoose.model(...)`).

### `kebab-case`
*   **URL Slugs & Routing:** All public web routes and API endpoints (e.g., `/api/auth/member/login`).
*   **File Names (Non-Components):** Config files, assets, and standard utility files (e.g., `generate-qr.js`, `vite.config.js`).

---

## Folder & Component Rules

*   **Client vs Server Separation:** Keep React code exclusively in `client/` and Express/Node code in `server/`.
*   **Single Responsibility:** A React component should do exactly one thing well. Break complex layouts into smaller components.
*   **Hooks and Services:** Abstract API calls into a `services/` folder in the frontend. Do not write raw `axios` calls directly inside React components; use a service function.

---

## API & Backend Rules

*   **RESTful Design:** Use nouns for endpoints, not verbs (e.g., `GET /api/tasks` instead of `GET /api/getTasks`).
*   **Middleware for RBAC:** Always use route guards (`requireMemberAuth`, `requireAdminAuth`, etc.) instead of verifying roles manually inside the controller.
*   **Stateless Requests:** Pass credentials using authorization headers (`Bearer <token>`). The server should rely purely on the JWT payload for authentication.
*   **Data Validation:** Validate all incoming requests (e.g., using Joi or Zod) at the API boundary before hitting Mongoose.

---

## Error Handling

*   **Never Swallow Errors:** Avoid empty `catch` blocks. If an error is caught, it must be either handled, logged, or rethrown safely.
*   **Standardized API Responses:** API errors must return a consistent payload structure:
    ```json
    {
      "success": false,
      "error": "INSUFFICIENT_APPROVALS",
      "message": "This action requires at least 3 admin approvals."
    }
    ```
*   **Graceful Degradation:** Frontend UI components must gracefully handle API failures (e.g., showing a toast notification instead of crashing).

---

## Logging & Security

*   **No Raw Console Logs in Prod:** Production code must avoid generic `console.log()` statements for sensitive operations.
*   **Audit Trails:** When performing critical actions (like deleting a user or publishing a notice), log the action, the initiator's ID, and the timestamp.
*   **No PII:** Never log or send back Personally Identifiable Information (passwords, JWT secrets) in error responses or console logs.

---

## No Duplicate Code (DRY)

*   **Don't Repeat Yourself:** Abstract duplicate blocks of calculation, business logic, or interface structures into shared utilities or hooks.
*   **Rule of Three:** If you write the exact same logic twice, keep it. If you write it a third time, extract it into a central, reusable utility function immediately.
