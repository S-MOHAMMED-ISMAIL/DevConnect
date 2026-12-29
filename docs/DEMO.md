# Seven-minute live demo plan

Live site: https://dev-connect-xi-three.vercel.app
Repository: https://github.com/S-MOHAMMED-ISMAIL/DevConnect

## Before recording

- Open the live site and API health URL once to allow free-tier cold starts to settle. Do not keep the service artificially awake.
- Prepare two separate browser profiles with authorized demo accounts, not real passwords on screen.
- Create a few honest example skills/projects on your own account. Use a new connection pair for the demo.
- Open the repository README, architecture diagram and test report in separate tabs.
- Keep any secret values, private messages and personal account settings off-screen.

| Time | Show | Suggested explanation |
|---|---|---|
| 0:00–0:40 | Live login and dashboard | “DevConnect helps developers showcase work, exchange technical knowledge and build a professional network. This is the deployed React frontend, Express API and Neon PostgreSQL database.” |
| 0:40–1:25 | Sign in with GitHub, edit profile, upload avatar | “GitHub OAuth complements email/password sign-in. A signed HTTP-only session authenticates requests; avatar images are optimized and stored on Cloudinary.” |
| 1:25–2:15 | Add/edit a portfolio project | “Projects include a description, technology tags and repository/live links. Backend ownership checks protect edits.” |
| 2:15–3:05 | Write and publish a short Markdown article | “The editor supports Markdown and fenced code. Published articles appear on the feed.” |
| 3:05–4:00 | Discover developers by skill/location; send request | “Discovery uses searchable filters and pagination; the database prevents duplicate connection pairs.” |
| 4:00–5:00 | Switch to second browser; show live notification, accept | “Notifications are persisted and delivered to the authenticated member via Socket.IO. The recipient can accept or decline a request.” |
| 5:00–5:45 | Endorse a connected developer's skill | “Endorsements require an accepted connection; uniqueness rules prevent repeated votes.” |
| 5:45–6:20 | Show updated dashboard and mobile layout | “TanStack Query handles cached server data, Zustand handles UI state, and the responsive design supports mobile screens.” |
| 6:20–7:00 | ER diagram, API health, repository and test report | “The application is deployed on free hosting plans. The latest Windows tests passed 35 of 35 and npm audit reported zero issues. The live checks also passed in my environment. Free-tier cold starts and strict cross-site cookie policies are remaining considerations.” |

Keep the presentation natural and verify the full flow before recording. Do not claim a feature or environment was tested unless you actually verified it. Upload the final recording as unlisted if the submission allows and add its URL to SUBMISSION.md.
