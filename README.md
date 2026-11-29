# Huddle by Microland

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Huddle%20by%20Microland-E8001D?style=for-the-badge" alt="Huddle by Microland" />
  <img src="https://img.shields.io/badge/Next.js-16.2.6-000000?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/AI_Engine-LangChain.js%20%2B%20Groq-FF6F00?style=for-the-badge" alt="LangChain.js + Groq" />
  <img src="https://img.shields.io/badge/RealTime-Socket.io-010101?style=for-the-badge&logo=socket.io" alt="Socket.io" />
  <img src="https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Deploy-Railway%20%2B%20Docker-0B0D0E?style=for-the-badge&logo=railway" alt="Railway + Docker" />
</p>

**Live Production Deployment (Railway):**
- **Main Web App & Real-Time Workspace:** https://huddle-web-production-3a7a4133.up.railway.app
- **AI Teammates Microservice:** https://ai-teammates-service-production.up.railway.app

---

## Executive Summary

**Huddle by Microland** is a hybrid hackathon team builder and real-time collaboration platform powered by an **Agentic AI Concierge** (LangChain.js + Groq). It solves the biggest bottleneck at hackathons: **turning a project idea into decomposed engineering tracks, matching candidates by skills, sending personalized QR-enabled outreach, and onboarding squads into a real-time workspace.**

---

## Key Capabilities

### 1. Agentic AI Team Concierge & Architecture Decomposition (`/createTeam`)
- Enter a hackathon project name, vision, timeline, team size, and tech stack.
- The AI Concierge decomposes the project into distinct **sub-teams / tracks** (e.g., *Frontend*, *Backend*, *AI/ML*, *DevOps*).
- Each sub-team includes:
  - Required member headcount
  - Target skills & stack
  - Architectural responsibilities & deliverables

### 2. Dynamic Talent Sourcing & Personalized Outreach (`/teamMates`)
- Clicking **"Find Teammates"** on any sub-team routes directly to Talent Discovery filtered for that role and ranks matching candidates by skill overlap.
- The **AI Email Modal** drafts personalized invitations citing the target role, project vision, timeline, matched skills, direct join URL, and an embedded **scannable QR code**.

### 3. Scannable Public QR Codes & Direct Join Pages (`/join/[teamId]`)
- Every team gets a high-resolution QR code and public invite link (`/join/:teamId`).
- Candidates scanning the QR code or opening the link see the project showcase, required skills, team leader details, and current roster, and can submit a **Request to Join** (with guest login redirect handling and duplicate-request checks).

### 4. Team Leader Approval & Profile Dashboard (`/profile`, `/profile/joinRequests`)
- Leaders review incoming join applications and accept/reject candidates in real time.
- Accepting a candidate atomically adds them to `Team.members` and `User.teams` and unlocks the team's chat workspace.
- The Profile Dashboard tracks **Projects I Built**, **Invitations & Requests Sent**, **Teams I Joined**, and **Incoming Requests**.

### 5. Real-Time Collaboration Workspace (`/profile/myTeams/[teamId]`)
- Persistent group chat powered by **Socket.io** with unread notifications and online presence.
- Built-in **Invite / QR** modal, team member management, shared repository/resource links, and optional **Convex** file attachment uploads.

### 6. Admin Analytics & DevBot Support
- Platform analytics dashboard (`/profile/dashboard`) with growth metrics, skill distributions, user management, and team overviews.
- Floating **DevBot** AI support assistant (`/api/ai/chat`) powered by Groq.

---

## System Architecture

Huddle runs as a dual-service architecture backed by **MongoDB Atlas** and **Groq Cloud**:

```text
                    ┌──────────────────────────────────────────┐
                    │        Client (Browser / Mobile)         │
                    │    Next.js 16 App Router + Socket.io     │
                    └────────────────────┬─────────────────────┘
                                         │
              ┌──────────────────────────┴──────────────────────────┐
              ▼                                                     ▼
┌──────────────────────────────┐                      ┌──────────────────────────────┐
│   Service 1: huddle-web      │                      │ Service 2: ai-teammates-svc  │
│   server.mjs (Port 3000)     │                      │ server.js (Port 5000)        │
├──────────────────────────────┤                      ├──────────────────────────────┤
│ • Next.js 16 App Router      │   REST / Bridge      │ • Express Microservice API   │
│ • Custom HTTP + Socket.io    │ ◄──────────────────► │ • LangChain.js + ChatGroq    │
│ • MongoDB Atlas (Mongoose)   │                      │ • Llama-3.3-70b-versatile    │
│ • NextAuth.js Authentication │                      │ • QR Code Generator          │
│ • Nodemailer SMTP + QR       │                      │ • Candidate Scorer & Drafter │
│ • Healthcheck: /api/health   │                      │ • Healthcheck: /api/health   │
└──────────────┬───────────────┘                      └──────────────┬───────────────┘
               │                                                     │
               ▼                                                     ▼
┌──────────────────────────────┐                      ┌──────────────────────────────┐
│        MongoDB Atlas         │                      │          Groq Cloud          │
│ Users, Teams, Requests, Chat │                      │        LLM Inference         │
└──────────────────────────────┘                      └──────────────────────────────┘
```

---

## Tech Stack

| Domain | Technology | Purpose |
|---|---|---|
| **Framework** | Next.js `16.2.6` (App Router), React `19` | Full-stack UI, SSR, and API route handlers |
| **Custom Server & Real-Time** | Node.js `>=20`, `server.mjs`, Socket.io `4.8.1` | Persistent HTTP + WebSocket server for chat & alerts |
| **AI Engine** | Groq API, LangChain.js (`@langchain/groq`), Zod | Architecture decomposition, candidate drafting, DevBot |
| **Database** | MongoDB Atlas & Mongoose `8` | Users, teams, chat history, join requests, unread alerts |
| **Authentication** | NextAuth.js `4`, `bcryptjs`, JWT | Credentials auth, optional OAuth, one-click demo mode |
| **Email & QR** | Nodemailer, `qrcode` | Invite & reset emails with inline QR attachments |
| **File Storage (Optional)** | Convex (`convex`) | Chat media & file attachment uploads |
| **Styling & Charts** | TailwindCSS `3.4`, Framer Motion, Chart.js, Recharts | Responsive dark/light theme & admin analytics |
| **Containers & Hosting** | Docker, Docker Compose, Railway | Multi-service production deployment |

---

## Project Structure

```text
Huddle/
├── ai-teammates-service/           # Standalone Express + LangChain/Groq microservice (Port 5000)
│   ├── public/                     # Standalone microservice web UI
│   ├── services/
│   │   ├── emailService.js         # AI outreach mailer + duplicate-invite tracking
│   │   ├── langchainService.js     # LangChain ChatGroq project decomposition & email drafting
│   │   ├── qrService.js            # Base64 QR code generator
│   │   └── server1Bridge.js        # Bridge to Main Server candidate pool (/api/teamMates)
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile                  # Production container for Railway / Docker
│   ├── package.json
│   ├── railway.json                # Railway service config (ai-teammates-service)
│   ├── server.js                   # Express entrypoint
│   └── test.js
│
├── convex/                         # Optional Convex storage functions for chat attachments
│   ├── _generated/
│   └── fileControls.js
│
├── public/                         # Static assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/              # Platform analytics & user management
│   │   │   ├── ai/                 # /api/ai/generatePlan & /api/ai/chat (DevBot)
│   │   │   ├── auth/[...nextauth]/ # NextAuth handler
│   │   │   ├── createTeam/         # Team CRUD
│   │   │   ├── forgot_password/    # Password reset email trigger
│   │   │   ├── getAttachmentUrl/   # Convex upload URL handler
│   │   │   ├── health/             # GET /api/health (Railway healthcheck)
│   │   │   ├── joinRequest/        # Public join request submission & status check
│   │   │   ├── profile/            # Profile, activity aggregator, & myTeams APIs
│   │   │   ├── reset_password/     # Password update handler
│   │   │   ├── sendEmail/          # Nodemailer SMTP invite with inline QR code
│   │   │   ├── signup/             # User registration
│   │   │   ├── teamMates/          # Candidate pool & discovery API
│   │   │   ├── updateSkills/       # Team skill updates
│   │   │   ├── viewProfile/        # Public user profile API
│   │   │   └── viewTeam/           # Public team preview API
│   │   ├── createTeam/             # AI Team Builder UI
│   │   ├── forgot_password/        # Forgot password page
│   │   ├── join/[teamId]/          # Public QR / invite landing page
│   │   ├── login/                  # Login page (Email/Password + One-Click Demo User)
│   │   ├── profile/                # Profile, joinRequests, myTeams/[teamId], & admin dashboard
│   │   ├── reset_password/         # Password reset page
│   │   ├── signup/                 # Registration page
│   │   ├── teamMates/              # Talent discovery page
│   │   └── teams/                  # Teams catalog page
│   ├── components/                 # Reusable UI components (Navbar, EmailModal, Team, etc.)
│   ├── context/                    # ThemeContext
│   ├── hooks/                      # useCreds, useChat
│   ├── lib/                        # mongo.js, groqClient.js, socket.js, convex.js, helpers
│   └── model/                      # Mongoose schemas (User, Team, Request, Unread)
│
├── .dockerignore
├── .env.example                    # Root environment template
├── .npmrc                          # Sets legacy-peer-deps=true for clean npm ci
├── DEPLOYMENT.md                   # Step-by-step Railway deployment guide
├── Dockerfile                      # Production container for Main Web + Socket.io service
├── docker-compose.yml              # Local multi-container setup (web + ai-service)
├── endpoints.md                    # Detailed API & Socket.io endpoint inventory
├── package.json
├── railway.json                    # Railway service config (huddle-web)
├── seed.js                         # Database seed script (users, teams, requests)
└── server.mjs                      # Custom Next.js + Socket.io HTTP server
```

---

## Local Installation & Setup

### 1. Prerequisites
- **Node.js** `v20+` (tested on `v22.13.1`)
- **MongoDB Atlas** connection URI (`MONGO_URI`)
- **Groq API Key** (`GROQ_API_KEY`) from [console.groq.com](https://console.groq.com)
- *(Optional)* Gmail App Password for transactional emails
- *(Optional)* Convex URL (`NEXT_PUBLIC_CONVEX_URL`) for team chat file uploads

### 2. Clone & Install Dependencies

```bash
git clone https://github.com/Rounit20/Huddle.git
cd Huddle

# Install root app dependencies (.npmrc enables legacy-peer-deps=true)
npm install

# Install AI microservice dependencies
cd ai-teammates-service
npm install
cd ..
```

### 3. Configure Environment Variables

Create `.env.local` in the project root (based on `.env.example`):

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/huddle?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

NEXT_PUBLIC_BASE_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000
AI_SERVICE_URL=http://localhost:5000

GROQ_API_KEY=gsk_your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
GROQ_TEXT_MODEL=openai/gpt-oss-20b

# Optional Gmail SMTP
GOOGLE_ACCOUNT_USER=your_email@gmail.com
GOOGLE_ACCOUNT_PASS=your_16_char_app_password
GOOGLE_ACCOUNT_APP_NAME="Huddle by Microland"
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_HOST=smtp.gmail.com

# Optional Convex (team chat attachments)
# NEXT_PUBLIC_CONVEX_URL=

# Optional OAuth Providers (buttons appear on /login only when configured)
# NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_ID=
# NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_SECRET=
# NEXT_PUBLIC_GITHUB_CLIENT_ID=
# NEXT_PUBLIC_GITHUB_CLIENT_SECRET=
# NEXT_PUBLIC_FACEBOOK_APP_ID=
```

Create `ai-teammates-service/.env` (based on `ai-teammates-service/.env.example`):

```env
PORT=5000
MAIN_SERVER_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000
GROQ_API_KEY=gsk_your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
GOOGLE_ACCOUNT_USER=your_email@gmail.com
GOOGLE_ACCOUNT_PASS=your_16_char_app_password
```

### 4. Seed Demo Data (Optional)

```bash
npm run seed
```

Pre-seeded accounts (plus **One-Click Test User Login** on `/login` for `demo@microland.com`):

| Role | Email | Password | Skills |
|---|---|---|---|
| **Team Lead** | `lead@huddle.dev` | `password123` | React Native, Next.js, Groq API, MongoDB |
| **Mobile Dev** | `priya.patel@huddle.dev` | `password123` | React Native, Expo, UI/UX, Mobile Dev |
| **AI Engineer** | `rohan.verma@huddle.dev` | `password123` | Groq API, LangChain.js, Python, ML |
| **DevOps / Cloud** | `ananya.iyer@huddle.dev` | `password123` | Docker, GCP, CI/CD, Linux, Kubernetes |
| **Full Stack** | `aarav.sharma@huddle.dev` | `password123` | React, Next.js, Node.js, TypeScript |

### 5. Run Locally

**Option A — Run Node processes directly:**
```bash
# Terminal 1: Main Web + Socket.io Server (http://localhost:3000)
npm run dev

# Terminal 2: AI Microservice (http://localhost:5000)
npm --prefix ai-teammates-service start
```

**Option B — Run production build locally:**
```bash
npm run build
NODE_ENV=production npm start
```

**Option C — Run with Docker Compose:**
```bash
docker compose up --build
```

---

## Cloud Deployment (Railway)

Because `server.mjs` runs a custom Next.js HTTP server with stateful **Socket.io** rooms and in-memory presence tracking, deploy on a persistent container host such as **Railway** (not serverless-only platforms).

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full step-by-step instructions covering:
- **Service 1 (`huddle-web`)**: Root directory `/`, built with [Dockerfile](./Dockerfile) & [railway.json](./railway.json), healthcheck `/api/health`.
- **Service 2 (`ai-teammates-service`)**: Root directory `ai-teammates-service`, built with [ai-teammates-service/Dockerfile](./ai-teammates-service/Dockerfile) & [ai-teammates-service/railway.json](./ai-teammates-service/railway.json), healthcheck `/api/health`.

---

## API & Socket.io Reference

For the full request/response reference, see [endpoints.md](./endpoints.md).

### Key Main Server REST Endpoints (`huddle-web`)
| Route | Methods | Purpose |
|---|---|---|
| `/api/health` | `GET` | Service healthcheck |
| `/api/auth/[...nextauth]` | `GET`, `POST` | NextAuth session & credentials/OAuth login |
| `/api/signup` | `POST` | Register a new user |
| `/api/ai/generatePlan` | `POST` | Decompose project idea into sub-teams & roles via Groq |
| `/api/ai/chat` | `POST` | DevBot AI support chat |
| `/api/createTeam` | `GET`, `POST`, `PATCH`, `DELETE` | Team discovery, creation, updates, and deletion |
| `/api/teamMates` | `POST` | Candidate pool for talent discovery |
| `/api/sendEmail` | `POST` | Send invitation email with inline QR code & log invite |
| `/api/viewTeam` | `GET` | Team preview data for `/join/[teamId]` |
| `/api/joinRequest` | `GET`, `POST` | Check membership status & submit join request |
| `/api/profile`, `/api/profile/activity`, `/api/profile/myTeams` | `GET`, `POST`, `PATCH` | Profile data, activity dashboard, and team workspace |

### Key AI Microservice Endpoints (`ai-teammates-service`)
| Route | Methods | Purpose |
|---|---|---|
| `/api/health` | `GET` | Microservice healthcheck |
| `/api/plan-team` | `POST` | Generate team QR, decompose tracks via LangChain/Groq, rank candidates |
| `/api/generate-draft` | `POST` | Draft personalized outreach email for a candidate |
| `/api/send-invite` | `POST` | Dispatch invite email and track sent status |
| `/api/team-status/:teamId` | `GET` | Retrieve team status and sent invites |

### Real-Time Socket.io Events (`server.mjs`)
`visit`, `join-room`, `message`, `remove-msg`, `get_notifs`, `read_msg`, `get_join_alerts`, `invite`, `apply-to-join`, `accept-alert`, `reject-alert`, `set_link`, `set_member`.

---

## License

This project is licensed under the MIT License.
