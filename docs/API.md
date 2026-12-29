# REST API
Base URLs: production https://devconnectserver-production.up.railway.app/api and local http://localhost:4000/api. all non-redirect responses use {success, data, message}. Example success: {"success":true,"data":{},"message":"OK"}. Failure: {"success":false,"data":null,"message":"Description"}. Browser requests use credentials: include, sending the HTTP-only devconnect_session cookie.

## Public endpoints
| Method | Route | Request / result |
|---|---|---|
| GET | /health | Database health |
| GET | /auth/providers | GitHub and avatar configuration flags |
| POST | /auth/register | name, username, email, password; 201 and cookie |
| POST | /auth/login | email, password; 200 and cookie |
| POST | /auth/logout | Clears cookie |
| GET | /auth/github | Redirect to GitHub |
| GET | /auth/github/callback | state and code; redirects to frontend |

## Protected endpoints
| Method | Route | Request / result |
|---|---|---|
| GET | /auth/me | Current member, public fields only |
| GET | /profiles/:username | Profile, skills, counts, projects, posts, relationship |
| PUT | /profile | name, headline, bio, location, githubUrl, websiteUrl, skills[] |
| POST | /profile/avatar | multipart image; JPEG/PNG/WebP ≤2 MiB |
| GET | /developers | q, skill, location, page; 12/page |
| POST | /projects | title, description, techStack[], repoUrl, liveUrl; 201 |
| PUT | /projects/:id | Same fields; owner only |
| DELETE | /projects/:id | Owner only |
| GET | /posts | q, page; 10/page |
| GET | /posts/:id | Post + author, count non-author read |
| POST | /posts | title, Markdown content, tags[]; 201 |
| PUT | /posts/:id | Same fields; author only |
| DELETE | /posts/:id | Author only |
| GET | /connections | Incoming, outgoing and accepted |
| POST | /connections | addresseeId; 201 |
| PATCH | /connections/:id | action: accept or reject; pending recipient only |
| DELETE | /connections/:id | Participant only |
| POST | /skills/:id/endorse | Connected developer only; 201 |
| DELETE | /skills/:id/endorse | Remove own endorsement |
| GET | /notifications | Latest 50 current-user notifications |
| PATCH | /notifications/read | Mark current user's notifications read |
| GET | /dashboard | Stats, feed, trending, suggestions |

Status codes: 200 success, 201 created, 400 input invalid, 401 unauthenticated, 403 forbidden, 404 resource unavailable, 409 duplicate, 413 upload too large, 429 limited, 503 provider disabled, 500 unexpected error.

Socket.IO clients connect with credentials; verified session is assigned a private user:<id> room. Event notification triggers client refetch after the database transaction commits.

## Example (PowerShell)

    $base = "http://localhost:4000/api"
    $body = @{name="Test Developer";username="test_dev";email="test@example.test";password="TestPassword123!"} | ConvertTo-Json
    Invoke-RestMethod -Uri "$base/auth/register" -Method Post -ContentType "application/json" -Body $body -SessionVariable session
    Invoke-RestMethod -Uri "$base/auth/me" -WebSession $session
