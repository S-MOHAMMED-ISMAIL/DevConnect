# DevConnect

A developer networking and portfolio platform for the Code A Nova full-stack internship brief.

DevConnect combines developer profiles, project portfolios, Markdown articles, searchable skills/location, connection requests, skill endorsements and persistent real-time notifications in a responsive React workspace.

## Live deployment

- Frontend: [DevConnect](https://dev-connect-xi-three.vercel.app)
- API health: [Railway health endpoint](https://devconnectserver-production.up.railway.app/api/health)
- Repository: [S-MOHAMMED-ISMAIL/DevConnect](https://github.com/S-MOHAMMED-ISMAIL/DevConnect)
- Database: Neon PostgreSQL; media: Cloudinary; authentication: GitHub OAuth and email/password.

The deployment uses Vercel Hobby, Railway Free, Neon Free and Cloudinary Free for a non-commercial internship demonstration. No paid hosting subscription was activated. Service availability depends on free usage allowances, idle sleep and provider policies.

**Verification (29 December 2026):** 35 automated tests passed locally (28 backend, 7 frontend), the production build passed, and npm audit reported zero vulnerabilities after dependency updates. The live API health and GitHub sign-in were confirmed; the project owner reported successful completion of the remaining live smoke checklist. See [test report](docs/TEST_REPORT.md) for the evidence and limitations.

## Stack
React 18, Vite, Tailwind CSS, TypeScript, TanStack Query, Zustand, Express, Prisma, PostgreSQL, JWT in HTTP-only cookies, bcrypt, GitHub OAuth, Cloudinary, Sharp, Multer, Socket.IO, Jest and Vitest.

## Repository
- client — React application, responsive UI, component tests.
- server — Express API, authentication, validation, Prisma schema, migration and backend tests.
- shared — framework-independent TypeScript API contracts.
- docs — API reference, architecture/ER/user-flow diagrams, deployment, milestone plan, demo and test report.
- compose.yaml — optional local PostgreSQL 16 container.
- Dockerfile, vercel.json — deployment configuration.

## Local setup (Windows PowerShell)
Prerequisites: Node.js 22.20.0 or a compatible supported Node.js release, npm, Git, Docker Desktop OR installed PostgreSQL. Use npm 11.21.3 as pinned in the deployment configuration to preserve the verified dependency overrides. Run the following from the extracted DevConnect folder.

    npx --yes npm@11.21.3 ci --include=dev
    Copy-Item server/.env.example server/.env
    Copy-Item client/.env.example client/.env
    node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

Paste the generated secret into JWT_SECRET in server/.env. Save the file. Then run:

    docker compose up -d --wait
    npm run db:generate
    npm run db:migrate
    npm run build -w shared
    npm run db:seed
    npm run dev

Open http://localhost:5173. API: http://localhost:4000/api/health. Use the same hostname for both services (do not mix localhost and 127.0.0.1).

Seed is OPTIONAL, only for local development; it adds fictional sample accounts/projects/posts/request/endorsement. Demo sign-in: demo@example.test / DevConnectDemo123!
Second account: priya_codes@example.test (same password). Other seed accounts: arjun_dev@example.test, maya_builds@example.test, noah_data@example.test, sana_dev@example.test. NEVER use the demo seed in a public production database.

If PostgreSQL is already running locally on port 5432, do not start Docker. Create a dedicated development role and database in SQL Shell or pgAdmin:

    CREATE ROLE devconnect LOGIN PASSWORD 'devconnect_local';
    CREATE DATABASE devconnect OWNER devconnect;
    CREATE DATABASE devconnect_test OWNER devconnect;

Choose unique names if those are already taken. Set DATABASE_URL in server/.env to actual credentials and port; URL-encode reserved password characters.

## Verification

    npm run build
    npm test
    npm audit

The default tests run backend unit and frontend component tests. Database integration tests are opt-in and require a separate test database. With Docker:

    docker compose exec db psql -U devconnect -d postgres -c "CREATE DATABASE devconnect_test;"
    $env:TEST_DATABASE_URL="postgresql://devconnect:devconnect_local@localhost:5432/devconnect_test?schema=public"
    $env:DATABASE_URL=$env:TEST_DATABASE_URL
    npm run db:migrate
    Remove-Item Env:DATABASE_URL
    $env:RUN_DB_TESTS="1"
    npm test
    Remove-Item Env:RUN_DB_TESTS
    Remove-Item Env:TEST_DATABASE_URL

Never point the test suite at production. It creates isolated sample accounts and removes those accounts after tests.

## External providers
The password-authenticated application starts without GitHub or Cloudinary credentials. GitHub sign-in and avatar upload become enabled after configuration. See [deployment and provider setup](docs/DEPLOYMENT.md). Do not purchase services for this internship.

## Deliverables
- [API endpoint documentation](docs/API.md)
- [Database schema and user flow diagrams](docs/ARCHITECTURE.md)
- [Milestone checklist](docs/MILESTONES.md)
- [Deployment instructions](docs/DEPLOYMENT.md)
- [7-minute demo walkthrough](docs/DEMO.md)
- [Test report](docs/TEST_REPORT.md)
- [Submission checklist and live links](docs/SUBMISSION.md)

## GitHub publishing
Create an empty repository named devconnect under your GitHub account. From the project root:

    git init
    git add .
    git commit -m "Build DevConnect developer networking platform"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/devconnect.git
    git push -u origin main

Check that server/.env and client/.env are ignored before pushing. Never commit secrets.

## Scope notes
Profiles, projects and articles are visible to authenticated members. Endorsements persist historically after connection removal, but new endorsements require an accepted connection. Password reset and email verification for local accounts are not specified in the brief; add them before public launch, along with monitoring and abuse controls. GitHub requires a verified primary email and does not automatically link an existing password account. A shared Socket.IO adapter is required for horizontal scaling. The hosted deployment is active as of 29 December 2026. GitHub OAuth and Cloudinary are configured; the project owner confirmed the live feature checklist. The component uses cross-site session cookies on the two free hosting domains; strict third-party-cookie settings can still affect sessions, and a common-site production architecture is a follow-up. Free plans may sleep or suspend service after limits are reached. Prisma 6.19.0 uses scoped overrides for vulnerable transitive dependencies; the patched dependency tree passed the local tests and npm audit, but a planned migration to a supported newer Prisma major remains recommended. This is an internship demonstration, not an independently audited production service.
