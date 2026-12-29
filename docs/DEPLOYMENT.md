# Deployment and provider setup
The brief requests Vercel (frontend), Railway (API), Neon (PostgreSQL), GitHub OAuth and Cloudinary. Check each provider's current free-tier eligibility and payment requirements before deploying. The application is deployed as of 29 December 2026 using the free tiers. Do not upgrade to a paid plan without approval.

| Component | Live configuration |
|---|---|
| GitHub | https://github.com/S-MOHAMMED-ISMAIL/DevConnect |
| Vercel | https://dev-connect-xi-three.vercel.app |
| Railway API | https://devconnectserver-production.up.railway.app |
| Neon | Dedicated production database in Singapore; migrations applied |
| Cloudinary | Free media environment; server-side credentials only |

No credentials are included in this document. Keep local and cloud databases separate, and never seed public production with shared demo credentials.

## Neon
Create a project and copy its PostgreSQL URL, preferably a direct connection for migrations, into Railway DATABASE_URL. Retain provider SSL parameters.

## GitHub OAuth
GitHub → Settings → Developer settings → OAuth Apps. Create an OAuth app for a local test:
- Homepage: http://localhost:5173
- Callback: http://localhost:4000/api/auth/github/callback

Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in server/.env. Restart API; the GitHub button should appear. A separate production OAuth app uses homepage https://dev-connect-xi-three.vercel.app and exact callback https://devconnectserver-production.up.railway.app/api/auth/github/callback. Keep wildcard matching disabled. OAuth requires verified primary email and validates state; access tokens are not stored.

## Cloudinary
Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend environment. Upload a JPEG/PNG/WebP image ≤2 MiB. Sharp decodes, rotates, resizes to 512×512 and encodes WebP before Cloudinary upload. Database stores secure URL. Secrets never go in the frontend.

## Railway
Import the GitHub monorepo from repository root. Use included Dockerfile. Configure:
- DATABASE_URL (Neon)
- JWT_SECRET (unique generated random value)
- NODE_ENV=production
- CLIENT_URL=https://dev-connect-xi-three.vercel.app (no trailing slash)
- API_URL=https://devconnectserver-production.up.railway.app
- COOKIE_SECURE=true
- COOKIE_SAME_SITE=none for different sites; lax for same-site domains
- OAuth and Cloudinary credentials

Set PORT=4000 and use target port 4000 for the generated Railway HTTPS domain. Deploy only the backend service; leave the repository root unchanged, use the root Dockerfile and clear auto-filled custom build and start commands. The Dockerfile installs npm 11.21.3, builds the backend and applies migrations before starting the API. Confirm /api/health is healthy.

## Vercel
Import same monorepo root, use Vite/Other framework preset, build: npm run build -w shared && npm run build -w client; install: npx --yes npm@11.21.3 ci --include=dev; output: client/dist. Included vercel.json handles SPA routes. Set VITE_API_URL=https://devconnectserver-production.up.railway.app before building. Deploy only the frontend with the root vercel.json (Other preset). Do not append /api to the origin.

**Cookie compatibility:** different Vercel/Railway registrable domains make cookies cross-site. HTTPS and SameSite=None are necessary but browsers that block third-party cookies can still reject sessions. Use an existing common-site domain with separate subdomains, or a supported first-party reverse proxy covering HTTP and Socket.IO, where available. For default domains confirm the evaluator's browser permits third-party cookies for this app. The owner reported hosted login and socket delivery worked in their live checks. This does not guarantee support for all browser privacy modes. If a session fails in a stricter browser, investigate cookie blocking rather than weakening CSRF or cookie protections.

## Final checks
- Register/log in/out; edit profile and upload avatar; reload.
- Publish Markdown and verify code highlighting.
- Search and connect with second account; accept and endorse.
- Check notifications in real time; repeat on mobile width.
- Verify GitHub sign-in on actual callback URL.
- Confirm no secrets and no default demo accounts in production.
- Add real frontend/API URLs to submission.

## Cost and operational notes
Remain on the free plans with no paid add-ons or payment details. Railway may pause service when credits are exhausted; cold starts can delay the first request. Account limits can change. Vercel Hobby is for personal/non-commercial use. Neon and Cloudinary impose free-tier quotas. Keep the Railway project private while retaining its public API URL.
