# System architecture

```mermaid
flowchart LR
    A[React SPA - Vercel] -->|REST and cookies| B[Express API - Railway]
    A <-->|Socket.IO private rooms| B
    B -->|Prisma ORM| C[(Neon PostgreSQL)]
    B -->|OAuth code exchange| D[GitHub]
    B -->|Optimized WebP avatar| E[Cloudinary]
    A --> F[TanStack Query cache]
    A --> G[Zustand UI state]
```

The deployed browser origin is https://dev-connect-xi-three.vercel.app. The public API origin is https://devconnectserver-production.up.railway.app. Local development continues to use a separate database.

The API validates mutations and checks ownership. Social actions and notifications are committed together before the socket emits.

## ER diagram

```mermaid
erDiagram
    USER ||--o{ PROJECT : owns
    USER ||--o{ BLOG_POST : writes
    USER ||--o{ SKILL : lists
    SKILL ||--o{ ENDORSEMENT : receives
    USER ||--o{ ENDORSEMENT : gives
    USER ||--o{ CONNECTION : requests
    USER ||--o{ CONNECTION : receives
    USER ||--o{ NOTIFICATION : recipient
    USER ||--o{ NOTIFICATION : actor
    USER {
      string id PK
      string email UK
      string username UK
      string passwordHash
      string githubId UK
      string name
      string headline
      string bio
      string location
      string avatarUrl
    }
    PROJECT {
      string id PK
      string userId FK
      string title
      string description
      string_arr techStack
      string repoUrl
      string liveUrl
    }
    BLOG_POST {
      string id PK
      string authorId FK
      string title
      string content
      string_arr tags
      int views
    }
    SKILL {
      string id PK
      string userId FK
      string name
      string normalizedName
    }
    ENDORSEMENT {
      string id PK
      string skillId FK
      string endorserId FK
    }
    CONNECTION {
      string id PK
      string pairKey UK
      string requesterId FK
      string addresseeId FK
      enum status
    }
    NOTIFICATION {
      string id PK
      string recipientId FK
      string actorId FK
      enum kind
      string message
      datetime readAt
    }
```

Additional unique composite constraints: Skill (userId, normalizedName), Endorsement (skillId, endorserId). Connection pairKey is sorted, preventing reverse duplicates. User deletion cascades subordinate rows.

## Registration to endorsement flow

```mermaid
flowchart TD
    A[Register email or GitHub] --> B[Signed HTTP-only JWT cookie]
    B --> C[Dashboard]
    C --> D[Edit profile and skills]
    D --> E[Add a portfolio project]
    E --> F[Discover developers]
    F --> G[Open developer profile]
    G --> H[Send connection request]
    H --> I[Recipient receives notification]
    I --> J{Recipient decision}
    J -->|Accept| K[Connected developers]
    J -->|Decline| L[Request removed]
    K --> M[Endorse skill]
    M --> N[Saved endorsement and notification]
    N --> O[Updated counts and dashboard]
```

## Auth sequence

```mermaid
sequenceDiagram
    participant U as Browser
    participant A as Express
    participant D as PostgreSQL
    U->>A: POST /auth/login
    A->>D: Find user by normalized email
    D-->>A: Password hash
    A->>A: Verify bcrypt and sign JWT
    A-->>U: HTTP-only Set-Cookie + public user
    U->>A: GET /dashboard with cookie
    A->>A: Validate signature and expiry
    A->>D: Query current user and dashboard
    D-->>A: Results
    A-->>U: API envelope
```
