# Contributing Standards

We welcome contributions from the engineering community. To ensure a smooth integration process and maintain high code quality, please adhere to the following workflow and standards when submitting changes to the E-Cell Web Portal.

## 1. Developer Workflow

1. **Fork the Repository:** Create a personal fork of the upstream repository.
2. **Clone Locally:** Clone your fork to your local development environment.
3. **Branch Out:** Create a new branch from `main` using our standardized naming convention.
4. **Develop & Test:** Implement your changes, adhering to the `coding-guidelines.md`. Ensure both the client and server run successfully without console errors.
5. **Commit:** Write clean, conventional commit messages.
6. **Push & Pull Request:** Push your branch to your fork and submit a Pull Request against the upstream `main` branch.

## 2. Branch Naming Convention

Branch names must clearly indicate the scope and intent of the work. Use lowercase and separate words with hyphens.

- `feat/` — For new features or significant enhancements (e.g., `feat/auth-namespaces`, `feat/team-chat`).
- `fix/` — For bug fixes and patches (e.g., `fix/admin-voting-race-condition`).
- `refactor/` — For structural code changes that neither fix a bug nor add a feature (e.g., `refactor/api-middleware-abstraction`).
- `docs/` — For documentation-only changes (e.g., `docs/local-setup-guide`).
- `chore/` — For maintenance tasks, dependency updates, or tooling configuration (e.g., `chore/update-react-router`).

## 3. Commit Message Style

We strictly follow the [Conventional Commits](https://www.conventionalcommits.org/) specification. Write your commit messages in the imperative mood.

**Format:** `<type>(<optional scope>): <description>`

**Types:**
- `feat:` — Introduces a new feature to the codebase.
- `fix:` — Patches a bug in your codebase.
- `refactor:` — A code change that neither fixes a bug nor adds a feature.
- `docs:` — Documentation only changes.
- `test:` — Adding missing tests or correcting existing tests.
- `chore:` — Changes to the build process or auxiliary tools and libraries.

**Example:** `feat(auth): implement 3-admin approval consensus logic`

## 4. Pull Request (PR) Checklist

Before submitting your PR for review, ensure your branch meets the following criteria. Reviewers will check against this list:

- [ ] **Local Verification:** The changes have been verified and work as expected on your local environment across both the client and server.
- [ ] **Console Hygiene:** The application builds and runs cleanly without throwing warnings, errors, or unnecessary debugging logs in the console.
- [ ] **Documentation Sync:** Any code changes affecting local setup, API contracts, or user workflows are reflected in the relevant Markdown documentation.
- [ ] **Visual Proof:** A short screen recording or screenshot is attached to the PR description to demonstrate visual or behavioral changes (mandatory for frontend updates).
- [ ] **No Secrets:** Ensure `.env` variables or sensitive API keys have not been accidentally committed.

## 5. Issue Reporting

If you identify a bug or wish to propose a feature enhancement, please open an issue using the standardized template below. Detailed reports expedite the triage process.

### Issue Template

```markdown
### Description
[Provide a clear and concise technical description of the bug or feature request.]

### Expected Behavior
[Describe what the system should do under normal circumstances.]

### Current Behavior
[Describe what the system is actually doing, including any stack traces or HTTP error codes.]

### Steps to Reproduce
1. Navigate to '[Route/Component]'
2. Execute '[Action/Function]'
3. Observe '[Result]'

### Environment Details
- OS: [e.g., macOS 14.1, Ubuntu 22.04]
- Node Version: [e.g., v18.16.0]
- Browser: [e.g., Chrome 120]

### Artifacts
[Attach relevant screenshots, GIFs, or logs to provide visual context.]
```
