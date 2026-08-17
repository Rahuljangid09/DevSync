# DevSync

A team project management backend with real GitHub integration and AI-generated progress summaries and documentation — built to demonstrate production-grade backend patterns, not just CRUD.

**Live API:** https://devsync-q0xz.onrender.com
**Repository:** https://github.com/Rahuljangid09/DevSync

> Note: hosted on Render's free tier — the first request after a period of inactivity may take 30–60 seconds to respond while the service spins back up.

---

## What it does

DevSync lets a team create a **workspace**, organize work into **projects**, break projects into **tasks** with deadlines and assignees, connect a project to a real **GitHub repository** to track commits, and generate two AI-powered outputs on demand: a plain-English **progress summary** and a structured **documentation draft** — both derived from real task and commit history, not templated text.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js, Express, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (access + refresh token rotation), bcrypt |
| Validation | Zod |
| External API | GitHub REST API via Octokit |
| AI | Google Gemini API |
| Deployment | Render (API) + Neon (PostgreSQL) |

---

## Key Features

- **JWT auth with refresh token rotation** — short-lived access tokens, rotated refresh tokens, logout invalidation
- **Role-based workspace access** — owner vs. member permissions enforced via middleware, not scattered checks
- **Real GitHub integration** — Octokit-based commit syncing, with GitHub tokens encrypted at rest (AES-256-CBC) before storage
- **Idempotent sync** — repeated syncs never create duplicate commits, enforced via a unique constraint + upsert
- **Two bounded AI features** — a progress summary that reasons about task velocity and deadline risk (not just restated counts), and a documentation generator that produces structured Markdown from real task/commit history
- **Centralized error handling** — a single error-handling middleware normalizes responses across validation errors (Zod), database errors (Prisma), auth errors, and unexpected failures
- **Workspace dashboard** — aggregated task counts, overdue tracking, and per-member workload in a single endpoint

---

## Architecture

```
Request → Middleware (auth, membership checks) → Controller → Prisma → Response
                                                        ↓
                                            Centralized Error Handler
```

- **Access control as middleware, not inline checks** — `requireWorkspaceMember`, `requireProjectMember`, and `requireTaskMember` each resolve access by walking up the resource hierarchy (Task → Project → Workspace), so controllers never duplicate permission logic.
- **Centralized error handling** — every controller throws (`AppError`, Zod, or Prisma errors); one error-handling middleware at the bottom of the middleware stack is the single source of truth for response shape and status codes.
- **Encrypted credentials at rest** — GitHub personal access tokens are encrypted (AES-256-CBC, random IV per encryption) before being stored, and only decrypted in-memory at the moment of an API call.

---

## Database Schema (overview)

```
User          → owns Workspaces, has WorkspaceMemberships, assigned Tasks
Workspace     → has many Projects, has many WorkspaceMembers
WorkspaceMember → joins User ↔ Workspace (many-to-many), carries a role (OWNER / MEMBER)
Project       → belongs to a Workspace, has many Tasks, Commits, Summaries, Documentation
Task          → belongs to a Project, optionally assigned to a User
Commit        → belongs to a Project, synced from GitHub (unique by sha)
Summary       → AI-generated progress summary, belongs to a Project
Documentation → AI-generated docs draft, belongs to a Project
Notification  → belongs to a User, created on task assignment
```

Full schema: [`prisma/schema.prisma`](./prisma/schema.prisma)

---

## API Endpoints

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Sign up |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Get current user (auth required) |

### Workspaces
| Method | Route | Description |
|---|---|---|
| POST | `/api/workspace` | Create a workspace |
| GET | `/api/workspace` | List workspaces you belong to |
| POST | `/api/workspace/:id/invite` | Invite a member (owner only) |
| DELETE | `/api/workspace/:id/members/:userId` | Remove a member (owner only) |
| GET | `/api/workspace/:id/dashboard` | Workspace-wide task/summary aggregation |

### Projects
| Method | Route | Description |
|---|---|---|
| POST | `/api/project/workspace/:id/projects` | Create a project |
| GET | `/api/project/workspace/:id/projects` | List a workspace's projects |
| GET | `/api/project/:id` | Get a project |
| PUT | `/api/project/:id` | Update a project |
| DELETE | `/api/project/:id` | Delete a project |

### Tasks
| Method | Route | Description |
|---|---|---|
| POST | `/api/project/:id/tasks` | Create a task under a project |
| GET | `/api/project/:id/tasks` | List tasks, supports `?status=&assignee=&sort=` |
| GET | `/api/task/:id` | Get a task |
| PUT | `/api/task/:id` | Update a task |
| DELETE | `/api/task/:id` | Delete a task |

### GitHub Integration
| Method | Route | Description |
|---|---|---|
| POST | `/api/project/:id/github/connect` | Connect a repo (encrypts and stores token) |
| POST | `/api/project/:id/github/sync` | Fetch and store latest commits |
| GET | `/api/project/:id/commits` | List synced commits |
| DELETE | `/api/project/:id/github/disconnect` | Disconnect and clear synced commits |

### AI Features
| Method | Route | Description |
|---|---|---|
| POST | `/api/project/:id/summary` | Generate a progress summary |
| GET | `/api/project/:id/docs` | List generated documentation |
| POST | `/api/project/:id/generate-docs` | Generate a documentation draft |

### Notifications
| Method | Route | Description |
|---|---|---|
| GET | `/api/notifications` | List your notifications |
| PATCH | `/api/notifications/:id/read` | Mark a notification as read |

All routes except `/auth/register` and `/auth/login` require a `Bearer <token>` in the `Authorization` header.

---

## Running Locally

**Prerequisites:** Node.js, PostgreSQL, a Gemini API key, a GitHub personal access token (for testing GitHub integration).

```bash
git clone https://github.com/Rahuljangid09/DevSync.git
cd DevSync
npm install
```

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/devsync"
JWT_SECRET="your-jwt-secret"
ENCRYPTION_KEY="64-character-hex-string"   # generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
GEMINI_API_KEY="your-gemini-api-key"
```

Run migrations and start the dev server:

```bash
npx prisma migrate dev
npm run dev
```

Server runs on `http://localhost:3000`.

---

## Design Decisions Worth Noting

- **Membership vs. ownership access levels** — workspace *members* can create and manage projects/tasks day-to-day; only the workspace *owner* can invite/remove members. This mirrors how real teams operate rather than gatekeeping every action behind admin approval.
- **GitHub tokens are never stored in plaintext** — encrypted with AES-256-CBC using a key held only in environment variables, separate from the database itself.
- **AI features are intentionally bounded** — both the summary and documentation generator are given a clearly defined input shape and asked to perform specific reasoning (e.g. calculating task velocity against a deadline), rather than acting as an open-ended assistant.
- **Sync is idempotent** — commits are upserted against a unique `sha`, so re-running a sync never creates duplicate data.

---

## Scope Notes (v1)

A few things were deliberately left out of v1 rather than rushed:
- Real-time updates (websockets)
- Deadline-proximity notifications (would require a scheduled job, separate from the request/response model used everywhere else)
- Editing AI-generated documentation after generation
- A frontend — this is a backend-first project by design; API is fully testable via Postman

---

## Author

Rahul Jangid — [GitHub](https://github.com/Rahuljangid09)
