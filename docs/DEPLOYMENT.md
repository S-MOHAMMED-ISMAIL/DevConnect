# Deployment and provider setup
The brief requests Vercel (frontend), Railway (API), Neon (PostgreSQL), GitHub OAuth and Cloudinary. Check each provider's current free-tier eligibility and payment requirements before deploying. This repository contains configuration, not live hosted resources. Do not upgrade to a paid plan without approval.

## Neon
Create a project and copy its PostgreSQL URL, preferably a direct connection for migrations, into Railway DATABASE_URL. Retain provider SSL parameters.

## GitHub OAuth
GitHub → Settings → Developer settings → OAuth Apps. Create an OAuth app for a local test:
- Homepage: http://localhost:5173
- Callback: http://localhost:4000/api/auth/github/callback

Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in server/.env. Restart API; the GitHub button should appear. Create a separate OAuth app for hosted deployment with actual HTTPS origin and callback. OAuth requires verified primary email and validates state; access tokens are not stored.

## Cloudinary
Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in backend environment. Upload a JPEG/PNG/WebP image ≤2 MiB. Sharp decodes, rotates, resizes to 512×512 and encodes WebP before Cloudinary upload. Database stores secure URL. Secrets never go in the frontend.

## Railway
Import the GitHub monorepo from repository root. Use included Dockerfile. Configure:
- DATABASE_URL (Neon)
- JWT_SECRET (unique generated random value)
- NODE_ENV=production
- CLIENT_URL (exact frontend HTTPS origin; no trailing slash)
- API_URL (exact backend HTTPS origin)
- COOKIE_SECURE=true
- COOKIE_SAME_SITE=none for different sites; lax for same-site domains
- OAuth and Cloudinary credentials

Railway supplies PORT. The Docker command applies migrations then starts the API. Confirm /api/health is healthy.

## Vercel
Import same monorepo root, use Vite/Other framework preset, build: npm run build -w shared && npm run build -w client; install: npm ci; output: client/dist. Included vercel.json handles SPA routes. Set VITE_API_URL to backend HTTPS origin before building.

**Cookie compatibility:** different Vercel/Railway registrable domains make cookies cross-site. HTTPS and SameSite=None are necessary but browsers that block third-party cookies can still reject sessions. Use an existing common-site domain with separate subdomains, or a supported first-party reverse proxy covering HTTP and Socket.IO, where available. For default domains confirm the evaluator's browser permits third-party cookies for this app. Test actual hosted login and sockets before claiming deployment finished.

## Final checks
- Register/log in/out; edit profile and upload avatar; reload.
- Publish Markdown and verify code highlighting.
- Search and connect with second account; accept and endorse.
- Check notifications in real time; repeat on mobile width.
- Verify GitHub sign-in on actual callback URL.
- Confirm no secrets and no default demo accounts in production.
- Add real frontend/API URLs to submission.
