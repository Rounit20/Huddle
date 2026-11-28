# Huddle by Microland — Endpoints Reference

Categorized inventory of all endpoints across both branches:
- **Agentic (`feature/ai-teammates-service`)** — Standalone Express server (`server.js`, default port `5000`)
- **Frontend / Main App (`main`)** — Next.js App Router API routes (`src/app/api/*`) + Socket.IO server (`server.mjs`, default port `3000`)

---

## 1. Agentic Endpoints (`feature/ai-teammates-service` — Port `5000`)

Defined in `server.js` on the `feature/ai-teammates-service` branch.

| Method | Endpoint | Purpose | Key Input / Output |
|---|---|---|---|
| `POST` | `/api/plan-team` | Creates an in-memory team + public QR code, runs LangChain/ChatGroq project decomposition into technical tracks, fetches candidates from Main Server (`POST /api/teamMates` via `server1Bridge.js`), ranks candidates per track, and checks invite status. | **In:** `{ description, techStack, membersNeeded?, timeline?, teamName?, leaderName?, leaderEmail? }` <br> **Out:** `{ success, team (with joinUrl, qrDataUrl), tracks, roles, architecturePlan }` |
| `POST` | `/api/generate-draft` | Uses LLM (`draftInvite`) to generate a personalized outreach email draft tailored to a candidate's skills and target architectural track. | **In:** `{ teamId, candidate, role, projectInfo, joinUrl? }` <br> **Out:** `{ success, draft }` |
| `POST` | `/api/send-invite` | Sends the invitation email to the candidate and marks them as invited (`Sent ✓`) for duplicate-invite prevention. | **In:** `{ teamId, candidateId, candidateEmail, candidateName, subject, body, joinUrl, qrDataUrl }` <br> **Out:** `{ success, candidateId, ...result }` |
| `GET` | `/api/team-status/:teamId` | Returns the active team record and list of sent invitations for the given `teamId`. | **Out:** `{ team, sentCount, sentInvites }` |
| `GET` | `/api/health` | Health check for the AI Teammates Concierge microservice. | **Out:** `{ status: "healthy", service: "ai-teammates-service", port }` |

> Also serves its own static web UI from `public/` (`index.html`, `app.js`, `style.css`) at `http://localhost:5000`.

---

## 2. Frontend / Main App Endpoints (`main` — Port `3000`)

Defined in `src/app/api/**/route.js` and `server.mjs` on the `main` branch.

### 2.1 Authentication & Account

| Method | Endpoint | File | Purpose |
|---|---|---|---|
| `GET`/`POST` | `/api/auth/[...nextauth]` | `src/app/api/auth/[...nextauth]/route.js` | NextAuth authentication handler (credentials, Google, Facebook OAuth, session management). |
| `POST` | `/api/signup` | `src/app/api/signup/route.js` | Registers a new user account in MongoDB (hashes password, stores user). |
| `POST` | `/api/forgot_password` | `src/app/api/forgot_password/route.js` | Initiates password reset flow (generates token and sends reset email). |
| `POST` | `/api/reset_password` | `src/app/api/reset_password/route.js` | Validates reset token and updates the user's password. |

### 2.2 Profile, Users & Teammates

| Method | Endpoint | File | Purpose |
|---|---|---|---|
| `GET` | `/api/profile` | `src/app/api/profile/route.js` | Fetches the currently logged-in user's profile (`getLoggedInUser`). |
| `POST` | `/api/profile` | `src/app/api/profile/route.js` | Updates user profile fields (`id, name, email, country, githubID, bio, skills`). |
| `GET` | `/api/viewProfile?id=<userId>` | `src/app/api/viewProfile/route.js` | Fetches a specific user's public profile by MongoDB `_id`. |
| `POST` | `/api/teamMates` | `src/app/api/teamMates/route.js` | Searches/lists available teammates from MongoDB (with offline `MOCK_USERS` fallback). **Used by `server1Bridge.js` in the agentic branch.** |

### 2.3 Teams & Collaboration

| Method | Endpoint | File | Purpose |
|---|---|---|---|
| `POST` | `/api/createTeam` | `src/app/api/createTeam/route.js` | Creates a new team in MongoDB and links it to the admin user's `teams` array (with offline demo fallback). |
| `GET` | `/api/createTeam?id=<userId>` | `src/app/api/createTeam/route.js` | Lists teams that the user is *not* already a member of (for discovery/joining, with `MOCK_TEAMS` fallback). |
| `PATCH` | `/api/createTeam` | `src/app/api/createTeam/route.js` | Updates team metadata (`teamId, name, hackathonName, email, description`). |
| `DELETE` | `/api/createTeam` | `src/app/api/createTeam/route.js` | Deletes a team and cleans up member `teams` references, pending `Request`s, and `Unread` notifications. |
| `GET` | `/api/profile/myTeams?id=<userId>` | `src/app/api/profile/myTeams/route.js` | Lists all teams where the user is a member (with `MOCK_MY_TEAMS` fallback). |
| `POST` | `/api/profile/myTeams` | `src/app/api/profile/myTeams/route.js` | Fetches full populated team details (`members.id`) by team `id`. |
| `PATCH` | `/api/profile/myTeams` | `src/app/api/profile/myTeams/route.js` | Leave-team flow (`myId, teamId, adminId`); transfers admin if admin leaves, or deletes team if last member leaves. |
| `GET` | `/api/viewTeam?id=<teamId>` | `src/app/api/viewTeam/route.js` | Fetches a single team document by `id`. |
| `POST` | `/api/updateSkills` | `src/app/api/updateSkills/route.js` | Updates a team's required `skills` array (`teamId, skillsArr`). |

### 2.4 Built-in AI & Email (on `main`)

| Method | Endpoint | File | Purpose |
|---|---|---|---|
| `POST` | `/api/ai/generatePlan` | `src/app/api/ai/generatePlan/route.js` | Uses Google Gemini (`gemini-2.5-flash-lite`) to generate a JSON hackathon implementation plan from `projectName, description, techStack, teamSize, timeline, hackathonName`. |
| `POST` | `/api/sendEmail` | `src/app/api/sendEmail/route.js` | Sends a styled HTML email via Nodemailer (`to, toName, subject, body, fromName`). |

### 2.5 File Attachments

| Method | Endpoint | File | Purpose |
|---|---|---|---|
| `POST` | `/api/getAttachmentUrl` | `src/app/api/getAttachmentUrl/route.js` | Uploads chat attachments (images, PDFs, docs) to Convex Cloud storage and returns the download URL. |

### 2.6 Admin & Analytics

| Method | Endpoint | File | Purpose |
|---|---|---|---|
| `GET` | `/api/admin/admin_data` | `src/app/api/admin/admin_data/route.js` | Returns aggregated platform analytics (top skills, user/team growth, request stats). |
| `POST` | `/api/admin/admin_data` | `src/app/api/admin/admin_data/route.js` | Admin-verified action endpoint on `admin_data`. |
| `DELETE` | `/api/admin/users_growth` | `src/app/api/admin/users_growth/route.js` | Admin-only user deletion; transfers ownership or deletes teams owned by the deleted user and cleans up references. |

### 2.7 Real-Time Socket.IO Events (`server.mjs`)

| Event | Direction | Purpose |
|---|---|---|
| `visit` | Client → Server | Registers a user's socket in the `onlineUsers` map for live notifications. |
| `message` | Client ↔ Server | Saves chat message to `Team.messages`, broadcasts to room, and creates `Unread` records for offline members. |
| `get_notifs` / `get_alerts` | Client ↔ Server | Fetches unread chat notifications. |
| `read_msg` | Client → Server | Clears unread notifications for a `roomId`. |
| `remove-msg` | Client → Server | Deletes a message from `Team.messages` and broadcasts update. |
| `get_join_alerts` | Client → Server | Fetches pending join requests and invitations for a user. |
| `invite` | Client → Server | Creates a `Request` invitation, emits socket alert, and sends email via Nodemailer. |
| `apply-to-join` | Client → Server | Submits a join application to a team admin via socket + email. |
| `accept-alert` | Client → Server | Accepts a join/invite request, adding the user to `team.members` and `user.teams`. |
| `reject-alert` | Client → Server | Rejects/deletes a pending `Request`. |
| `set_link` | Client → Server | Adds a shared repo/Figma link to a team. |
| `set_member` | Client → Server | Removes a member from a team and updates the user document. |

---

## 3. Integration Touchpoints (Joining Both Branches)

1. **Candidate Fetching:** Agentic `POST /api/plan-team` (`server1Bridge.js`) calls `POST http://localhost:3000/api/teamMates` on `main`.
2. **Team Creation & Join URL:** Agentic `POST /api/plan-team` currently generates an in-memory `teamId` and `joinUrl` (`http://localhost:3000/join/<teamId>`), whereas `main` persists teams via `POST /api/createTeam` and views them via `GET /api/viewTeam?id=...` (note: `/join/[teamId]` page may need to be wired or mapped to `main`'s team routes).
3. **Invites & Email:** Agentic `POST /api/send-invite` sends email directly via `emailService.js`, while `main` has `POST /api/sendEmail` and Socket.IO `invite` (which also creates a `Request` record in MongoDB).
4. **AI Planning:** `main` has `POST /api/ai/generatePlan` (Gemini) while Agentic has `POST /api/plan-team` (LangChain + ChatGroq).

