# Test results — 29 December 2026

Verified with Node 24.24.0, PostgreSQL (embedded local test instance, version 19.0 beta binary used by the isolated verification environment), Prisma 6.19.0, Jest 29, Vitest 3 and Chromium. The project uses PostgreSQL 16 in its local Docker configuration; the verification database is a separate PostgreSQL instance rather than the Docker service. All required migrations applied successfully on clean development and test databases.

| Verification | Result |
|---|---|
| TypeScript shared, server and client compilation | PASS |
| Prisma generate and migration deploy | PASS |
| Local sample data seed | PASS |
| Backend Jest suites | 28/28 passed (9 validation/auth, 19 DB-backed integration) |
| Frontend Vitest suite | 7/7 passed |
| Total automated unit/component/integration tests | 35/35 passed |
| Production Vite bundle | PASS |
| Chromium desktop 1440×1000 | PASS |
| Chromium mobile 390×844 | PASS; no horizontal overflow on dashboard/profile |
| Browser JavaScript errors during tested flow | 0 |

## Backend coverage
Registration, HTTP-only cookie, session protection, incorrect login, duplicate users, input validation, CSRF origin guard, profile edits and skill deduplication, search filter, self-connection prevention, connection requests and notifications, recipient-only accept, outsider denial, prerequisite and unique endorsement, retained endorsement on case-only skill rename, portfolio CRUD/ownership, Markdown blog CRUD/ownership, dashboard and notification isolation, socket session rejection for unauthorized connection and successful realtime delivery to authenticated recipient, logout and login.

## Frontend coverage
Tag normalization, initials, pagination boundary and next page, Markdown fenced code and safe HTML handling, retry action, developer profile link.

## Browser smoke flow
The built frontend was served locally and tested against the actual Express API and PostgreSQL. Verified login → dashboard → skill search → profile → project creation and deletion → Markdown preview, publication and deletion → received request acceptance → endorsement. Inspected login, dashboard, discovery and profile at desktop width; inspected dashboard and profile at mobile width. The UI smoke harness uses Chromium outside the repository; automated Jest/Vitest sources are included.

## Remaining checks
- Configure GitHub OAuth credentials and verify actual GitHub sign-in/redirect.
- Configure Cloudinary credentials and verify real avatar upload/URL persistence.
- Publish GitHub repository and deploy frontend, backend and database; verify hosted session-cookie behavior and socket delivery.
- Test local Windows installation and Docker/PostgreSQL 16 on the user's machine.
- Perform final demo recording or live walkthrough. The repository contains a timed script, not a finished recording.

This is a locally verified functional implementation, not a claim of production deployment or an independent security audit.
