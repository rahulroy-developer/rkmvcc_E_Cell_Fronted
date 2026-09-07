# Contributing Standards & Developer Workflow

We welcome contributions to the **RKMVCC E-Cell Web Platform**. To ensure architectural stability, security, and high code quality, please adhere strictly to the following standards and workflow.

---

## 1. Local Development Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: v6.0 or higher running locally on `mongodb://localhost:27017` (or MongoDB Atlas connection string)
- **Git**: v2.30 or higher

### Step-by-Step Instructions

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/ShadowLegend007/E-Cell-Website.git
   cd E-Cell-Website
   ```

2. **Start the Backend API Service:**
   ```bash
   cd server
   npm install
   # Ensure server/.env exists (pre-configured development defaults provided)
   npm start
   # -> API server starts on http://localhost:5000
   ```

3. **Run the Automated Integration Test Suite:**
   ```bash
   # From the server/ directory:
   npm run test:flow
   # -> Must execute and pass all 10/10 integration tests
   ```

4. **Start the Frontend Client:**
   ```bash
   # Open a new terminal in the repository root:
   npm install
   npm run dev
   # -> Vite development server starts on http://localhost:5173
   ```

5. **Test Account Credentials:**
   Default test accounts for Super Admin, Admin, and Normal Member are documented in:
   👉 **[Default Credentials Guide (`pass word.md`)](../pass%20word.md)**

---

## 2. Branch Naming Convention

Create descriptive branch names using kebab-case with the appropriate category prefix:

- `feat/` — New feature or enhancement (e.g., `feat/id-card-pdf-export`)
- `fix/` — Bug fixes or security patches (e.g., `fix/admin-duplicate-vote-guard`)
- `refactor/` — Code changes that neither fix bugs nor add features (e.g., `refactor/jwt-verification-helper`)
- `docs/` — Documentation updates only (e.g., `docs/api-contract-sync`)
- `chore/` — Dependency upgrades or configuration changes (e.g., `chore/update-vite`)

---

## 3. Commit Message Style

We strictly follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

**Format:** `<type>(<scope>): <subject>`

**Examples:**
- `feat(consensus): enforce self-approval restriction on member deactivation`
- `fix(team): require at least one admin during squad creation`
- `docs(credentials): document default passwords and role permissions`
- `test(flow): verify 10-step end-to-end integration workflow`

---

## 4. Pull Request (PR) Checklist

Before submitting a Pull Request, ensure every item below is verified:

- [ ] **Zero-Touch Public Site:** Confirmed that no pre-existing public website files (`src/App.jsx`, `src/components/*`) have been modified.
- [ ] **Backend Integration Suite:** Executed `cd server && npm run test:flow` and verified that all 10 integration tests pass without error.
- [ ] **Frontend Build:** Executed `npm run build` from root and verified that Vite compiles with 0 errors.
- [ ] **Role Token Namespaces:** Confirmed that endpoints use the proper JWT middleware (`requireMemberAuth`, `requireAdminAuth`, or `requireSuperAdminAuth`).
- [ ] **No Committed Secrets:** Checked git diff to ensure real credentials, private keys, or modified `.env` files are not staged.
- [ ] **Documentation Sync:** Updated relevant markdown docs in `docs/` if API contracts, schemas, or routes were altered.

---

## 5. Issue Reporting

If you encounter bugs or want to request features, please open a GitHub Issue with the format below:

```markdown
### Summary
[Concise summary of the bug or requested enhancement]

### Steps to Reproduce
1. Log in via '[Portal Route]' with role '[Role]'
2. Perform action '[Action]'
3. Observe error or unexpected behavior

### Expected Behavior
[What should happen according to specification]

### Actual Behavior
[What actually happened, including HTTP status codes or console errors]

### Environment
- OS: [e.g. Windows 11, Ubuntu 22.04, macOS 14]
- Node Version: [e.g. v20.11.0]
- Browser: [e.g. Chrome 124, Firefox 125]
```

---

## 6. Related Documentation Links

- 🔑 **[Default Passwords & Access Guide](../pass%20word.md)**
- 📖 **[System Architecture & Data Models](./architecture.md)**
- 📋 **[Engineering README & API Catalog](./README.md)**
- 📐 **[Coding Guidelines & Standards](./coding-guidelines.md)**
- 🧭 **[Engineering Roadmap](./roadmap.md)**
