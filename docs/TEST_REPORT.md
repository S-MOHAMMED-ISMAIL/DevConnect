# Test results — 29 December 2026

Initial isolated verification used Node 24.24.0, PostgreSQL (embedded local test instance, version 19.0 beta binary used by the isolated verification environment), Prisma 6.19.0, Jest 29, Vitest 3 and Chromium. The project uses PostgreSQL 16 in its local Docker configuration; the verification database is a separate PostgreSQL instance rather than the Docker service. All required migrations applied successfully on clean development and test databases.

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

## Final Windows verification — 29 December 2026

After the dependency security upgrades, the project owner provided terminal logs from Windows using Node 22.20.0, PostgreSQL 18.6, Prisma 6.19.0, npm 11.21.3 for dependency resolution, and Vitest 5.1.2.

| Verification | Result |
|---|---|
| Backend Jest: validation and database integration | 28 of 28 passed |
| Client Vitest component tests | 7 of 7 passed |
| Combined automated total | 35 of 35 passed |
| TypeScript and Vite production build | Passed |
| npm audit (all dependencies) | 0 reported vulnerabilities |
| npm audit --omit=dev | 0 reported vulnerabilities |
| GitHub local OAuth | Sign-in demonstrated |
| Cloudinary local upload | Updated profile and matching stored asset shown |

Dependency changes include sharp 0.35.6, zod 4.6.7, react-router-dom 7.18.8 and scoped Prisma config overrides (deepmerge-ts 8.0.0 and effect 3.22.1). The overrides were tested and avoided a breaking Prisma major upgrade. Audit results describe the tested tree at that time and are not a guarantee of future security.

## Production acceptance — 29 December 2026

| Check | Result / evidence |
|---|---|
| GitHub repository push | Confirmed by terminal log |
| Neon production migration | Confirmed by Prisma terminal output |
| Railway deployment | Successful, dashboard shown |
| Live API health | success=true; database=connected |
| Production provider flags | github=true; avatarUpload=true |
| Vercel production deployment | Ready, dashboard shown |
| GitHub OAuth production sign-in | Authenticated dashboard shown |
| Session reload, logout and login; email registration | Owner-reported pass |
| Profile, avatar upload, portfolio and Markdown publication | Owner-reported pass |
| Two-account connection, endorsement and realtime notification | Owner-reported pass |
| Mobile layout and alternate browser | Owner-reported pass |

Live frontend: https://dev-connect-xi-three.vercel.app
API health: https://devconnectserver-production.up.railway.app/api/health

The front-end and API use different sites. Login was confirmed in the owner's tested browser(s), but universal compatibility with third-party cookie blocking was not established. Free service suspension/cold starts are also possible. A formal external security audit, load test and Docker-on-Windows validation were not performed. The seven-minute recording or live walkthrough still needs to be completed by the owner.

This report distinguishes automated local results, screenshots/logs and owner-reported acceptance checks.
