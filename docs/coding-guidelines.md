# Coding Guidelines

This document outlines the strict coding standards, architectural patterns, and conventions expected within the E-Cell Web Portal repository. Compliance is required for all pull requests.

## 1. Architectural Patterns

- **Separation of Concerns:** Client-side React logic must remain in `client/` and server-side Express logic in `server/`. Do not bleed backend secrets or logic into the client layer.
- **Service Layer Abstraction:** In the backend, keep Express Controllers thin. Extract complex business logic (e.g., interacting with Google APIs, Cloud Storage, or complex MongoDB aggregations) into dedicated files within the `services/` directory.
- **Frontend API Abstraction:** React components must not contain raw `axios` or `fetch` calls. All HTTP requests must be abstracted into frontend service functions inside `client/src/services/` to centralize base URLs, headers, and token injection.

## 2. Naming Conventions

Consistency in naming reduces cognitive load and prevents syntax errors.

- **`PascalCase`**: Required for all React components (e.g., `ProfileCard.jsx`) and ES6 Class definitions (e.g., `class MailService`).
- **`camelCase`**: Required for variables, constants, objects, helper functions, controllers, and Mongoose model instances (e.g., `const approvalThreshold = 3`, `function verifyAdmin()`).
- **`kebab-case`**: Required for all URL slugs, API endpoints (e.g., `/api/auth/member-login`), and non-component filenames (e.g., `generate-qr.js`, `vite.config.js`).

## 3. API & Backend Rules

- **RESTful Design:** Endpoints must utilize nouns representing resources, utilizing appropriate HTTP verbs (GET, POST, PUT, DELETE). Never use verbs in the URL path (e.g., use `GET /api/tasks`, not `GET /api/getTasks`).
- **Middleware-Driven RBAC:** Role-based access control must be enforced via route guards (`requireMemberAuth`, `requireAdminAuth`). Do not manually verify roles inside the controller logic.
- **Stateless Authentication:** The server must rely entirely on the JWT payload parsed from the `Authorization: Bearer <token>` header. Session states must not be stored on the server.
- **Schema Validation:** All incoming request bodies and query parameters must be validated at the API boundary using validation libraries (Joi or Zod) before being processed by Mongoose.
- **WebSocket Security:** WebSocket (`socket.io`) connections must be authenticated via JWT before the client is permitted to join any partitioned team rooms or emit events.
- **Cloud Agnosticism:** Cloud storage logic (AWS, GCP, Cloudinary) must be abstracted behind a unified service interface to prevent vendor lock-in.

## 4. Error Handling

- **Explicit Catching:** Never swallow errors. Empty `catch` blocks are strictly prohibited. Errors must be handled gracefully, logged appropriately, or rethrown to a global error handler.
- **Standardized Payloads:** All API errors must return a consistent JSON structure to allow predictable frontend parsing:
  ```json
  {
    "success": false,
    "error": "INSUFFICIENT_APPROVALS",
    "message": "This action requires at least 3 admin approvals."
  }
  ```
- **Graceful Degradation:** The React frontend must anticipate API failures and degrade gracefully, presenting user-friendly toast notifications or fallback UI states rather than crashing the component tree.

## 5. Logging & Security

- **Production Logging:** Avoid raw `console.log()` statements for sensitive operations in production. Utilize a robust logging library (e.g., Winston or Pino).
- **Audit Trails:** Critical state mutations (e.g., deleting a user, publishing a global notice) must be explicitly logged, recording the initiator's ID, the action, and the timestamp.
- **Data Sanitization:** Never log or transmit Personally Identifiable Information (PII) or secrets (passwords, JWT signatures) in error responses or console output.

## 6. Code Quality (DRY)

- **Don't Repeat Yourself (DRY):** Abstract duplicate calculation blocks, business logic, or interface structures into shared utilities or hooks.
- **The Rule of Three:** If a specific block of logic is written twice, it may remain inline. If it is written a third time, it must immediately be extracted into a central, reusable utility function.
