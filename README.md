# 🚀 Huddle by Microland

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Huddle%20by%20Microland-E8001D?style=for-the-badge" alt="Huddle by Microland" />
  <img src="https://img.shields.io/badge/Next.js-15.1.0-000000?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/AI_Engine-LangChain.js%20%2B%20Groq%20Llama%203.3-FF6F00?style=for-the-badge" alt="LangChain.js + Groq" />
  <img src="https://img.shields.io/badge/RealTime-Socket.io-010101?style=for-the-badge&logo=socket.io" alt="Socket.io" />
  <img src="https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Styling-TailwindCSS%20Dark-06B6D4?style=for-the-badge&logo=tailwindcss" alt="TailwindCSS" />
</p>

---

## 📌 Executive Summary

**Huddle by Microland** is an enterprise-grade, hybrid hackathon team builder and real-time collaboration ecosystem. Powered by an autonomous **Agentic AI Concierge** (LangChain.js + Groq Llama-3.3-70B), Huddle solves the single biggest bottleneck at modern hackathons: **rapid, skill-aligned squad formation, architectural decomposition, and friction-free candidate onboarding**.

Whether teaming up in-person by scanning a physical QR code at a booth or receiving a hyper-personalized AI email invite, Huddle turns unstructured project ideas into organized sub-teams, automated candidate outreach, real-time team workspaces, and verified member management.

---

## 🌟 Key Capabilities

### 1. 🤖 Agentic AI Team Concierge & Architecture Decomposition
- Enter a hackathon project vision and tech stack.
- The AI Concierge decomposes the problem statement into distinct **sub-teams** (e.g., *Frontend & Mobile UI*, *Backend & Telemetry APIs*, *DevOps & Edge Deployment*).
- For each sub-team, the AI computes:
  - **Required member count** (e.g., *"1 needed"*, *"2 needed"*).
  - **Target skills & competencies**.
  - **Modular architectural objectives & deliverables**.

### 2. 🎯 Dynamic Talent Sourcing & Personalized Outreach
- Clicking **"🔍 Find Teammates"** on any AI sub-team card immediately routes to Talent Discovery pre-filtered for that role.
- Matching candidates are automatically ranked and surfaced to the top based on skill intersections.
- The **AI Email Generator** produces personalized invitation drafts citing:
  - Exact target role.
  - Project vision & timeline.
  - Candidate's specific highlighted skills.
  - An embedded **scannable QR code** and direct join link.

### 3. 📱 Scannable Public QR Codes & Direct Join Landing Pages (`/join/:teamId`)
- Every team receives an automatically generated, high-resolution QR code and a direct public link (`http://localhost:3000/join/:teamId`).
- When a candidate scans the QR code with their mobile phone or clicks the email link:
  - **Project Showcase:** Displays project vision, hackathon badge, required skills cloud, and current team roster.
  - **One-Click Application:** Candidates click **"🚀 Request to Join Team"** (with an optional pitch note).
  - **Smart Session Awareness:** Handles guests (prompts login/signup and redirects back), existing members, and pending requests gracefully.

### 4. 👑 Team Leader Approval Workflow (`/profile/joinRequests`)
- Team leaders retain complete governance over their roster.
- Incoming join requests appear in real time on the leader's dashboard.
- Clicking **"Accept"** atomically:
  - Adds the candidate to `Team.members`.
  - Pushes the project into the candidate's `User.teams`.
  - Unlocks access to the real-time team chat and workspace.

### 5. 📊 Complete Profile & Project Activity Dashboard (`/profile`)
- **Projects I Built:** Manage projects you created, view member rosters, open team chat, share QR codes on the spot, or find teammates with AI.
- **Invitations & Requests Sent:** Real-time tracking of every invitation sent to teammates with live status badges (`Joined Squad ✓` or `Delivered via Email & QR ✉️`).
- **Teams I Joined:** Quick access to squads where you collaborate as a contributor.
- **Incoming Requests:** Instant overview of pending candidates awaiting approval.

### 6. 💬 Real-Time Collaboration Workspace (`/profile/myTeams/:teamId`)
- Persistent group chat powered by **Socket.io**.
- In-chat **"Invite / QR"** modal to display and download scannable QR codes during in-person presentations.
- Team member list, GitHub repository link integration, and Cloudinary media attachment support.

---

## 🏛 System Architecture & Topology

Huddle operates as a synchronized dual-service architecture:

```
                          ┌──────────────────────────────────────────────┐
                          │         Client (Browser / Mobile)            │
                          │   Next.js 15 App Router (localhost:3000)     │
                          └──────────────────────┬───────────────────────┘
                                                 │
                   ┌─────────────────────────────┴─────────────────────────────┐
                   │                                                           │
                   ▼                                                           ▼
     ┌───────────────────────────┐                               ┌───────────────────────────┐
     │      Server 1 (Root)      │                               │    Server 2 (Microservice)│
     │     Next.js + Express     │                               │   ai-teammates-service    │
     │      localhost:3000       │                               │      localhost:5000       │
     ├───────────────────────────┤                               ├───────────────────────────┤
     │ • Next.js 15 App Router   │                               │ • Standalone Express API  │
     │ • Socket.io Engine        │                               │ • LangChain.js & Groq     │
     │ • MongoDB Atlas (Mongoose)│                               │ • Llama-3.3-70b-versatile │
     │ • NextAuth Authentication │                               │ • QR Code Generator       │
     │ • Nodemailer SMTP Gateway │                               │ • Architecture Planner    │
     │ • In-App Chat & Profile   │                               │ • Candidate Scorer Bridge │
     └─────────────┬─────────────┘                               └─────────────┬─────────────┘
                   │                                                           │
                   │ REST API / Sockets                                        │ Microservice Bridge
                   ▼                                                           ▼
     ┌───────────────────────────┐                               ┌───────────────────────────┐
     │       MongoDB Atlas       │                               │         Groq Cloud        │
     │  Users, Teams, Requests   │                               │     Ultra-Fast LLM API    │
     └───────────────────────────┘                               └───────────────────────────┘
```

---

## 📂 Project Directory Structure

```text
Huddle_Microland_hackathon/
├── ai-teammates-service/           # Port 5000: Standalone AI Concierge microservice
│   ├── services/
│   │   ├── emailService.js         # AI email drafting with role context
│   │   ├── langchainService.js     # LangChain.js Groq architecture planner
│   │   ├── qrService.js            # Base64 QR code generation engine
│   │   └── server1Bridge.js        # Internal bridge to Server 1 user pool
│   ├── .env.example                # Microservice environment template
│   ├── package.json                # LangChain & Groq dependencies
│   ├── server.js                   # Express microservice entrypoint
│   └── test.js                     # AI service health & integration tests
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai/generatePlan/    # Sub-team & role decomposition API
│   │   │   ├── createTeam/         # Team CRUD & atomic roster management
│   │   │   ├── joinRequest/        # Public join request submission & check
│   │   │   ├── profile/activity/   # Projects built & invitations sent aggregator
│   │   │   ├── profile/myTeams/    # Team chat & workspace data API
│   │   │   ├── sendEmail/          # Nodemailer SMTP with QR code attachment
│   │   │   ├── teamMates/          # Candidate pool & talent filtering API
│   │   │   └── viewTeam/           # Public team invite data provider
│   │   ├── createTeam/             # AI Team Builder with interactive sub-teams
│   │   ├── join/[teamId]/          # Dedicated Public QR / Invite Landing Page
│   │   ├── profile/
│   │   │   ├── page.js             # Profile & Activity Dashboard
│   │   │   ├── joinRequests/       # Leader approval & incoming applications
│   │   │   └── myTeams/            # Real-time chat workspace & QR modal
│   │   ├── teamMates/              # Talent Discovery with role sorting banner
│   │   ├── teams/                  # All Hackathon Teams catalog
│   │   ├── layout.js               # Global dark layout & providers
│   │   └── page.js                 # Hero landing page
│   ├── components/
│   │   ├── CustomAvatar.jsx        # Initials-based avatar component
│   │   ├── EmailModal.jsx          # Role-aware email modal with QR link
│   │   ├── Footer.jsx              # Huddle footer branding
│   │   ├── Navbar.jsx              # Main responsive navigation
│   │   ├── Team.jsx                # Team card component
│   │   └── TeammateCard.jsx        # Candidate discovery card
│   ├── model/
│   │   ├── request-model.js        # Join applications & invitations schema
│   │   ├── team-model.js           # Hackathon squads & chat schema
│   │   └── user-model.js           # User accounts & skills schema
│   └── lib/
│       ├── mongo.js                # Cached MongoDB connection handler
│       └── socket.js               # Client Socket.io instance
│
├── .env.example                    # Main environment variables template
├── .gitignore                      # Git ignore rules for node_modules, .env, build
├── package.json                    # Root dependencies & lifecycle scripts
├── seed.js                         # Database populator (users, teams, requests)
├── server.mjs                      # Root server (Next.js 15 + Socket.io on Port 3000)
└── tailwind.config.mjs             # Huddle dark mode palette & styles
```

---

## 🛠 Tech Stack

| Domain | Technology | Purpose |
|---|---|---|
| **Framework** | **Next.js 15.1.0 (App Router)** | High-performance React framework for server and client components |
| **Runtime** | **Node.js (v20+)** | Server execution and real-time socket hosting |
| **AI Framework** | **LangChain.js** | Prompt chaining, schema parsing, and agent orchestration |
| **LLM Provider** | **Groq Cloud (`ChatGroq`)** | Sub-second inference powered by `llama-3.3-70b-versatile` |
| **Real-Time** | **Socket.io 4.8.1** | Instant team chat, online presence, and real-time request notifications |
| **Database** | **MongoDB Atlas & Mongoose 8** | Cloud document storage for users, teams, messages, and requests |
| **Auth** | **NextAuth.js & bcryptjs** | Secure credential authentication and session management |
| **Email & QR** | **Nodemailer & `qrcode`** | Transactional invitation emails with scannable QR attachments |
| **Styling** | **TailwindCSS 3.4** | Modern responsive dark theme (`#0A0A0A`, `#111111`, `#E8001D`) |

---

## ⚙️ Installation & Setup Guide

### 1. Prerequisites
- **Node.js** (v20.0.0 or higher recommended)
- **MongoDB Atlas** database connection URI
- **Groq API Key** (free at [console.groq.com](https://console.groq.com))
- **Gmail Account & App Password** (for transactional invite emails)

---

### 2. Clone the Repository
```bash
git clone https://github.com/shauryaadi99/Huddle_Microland_hackathon.git
cd Huddle_Microland_hackathon
```

---

### 3. Install Dependencies

#### Install Main Server Dependencies (Root):
```bash
npm install
```

#### Install AI Microservice Dependencies:
```bash
cd ai-teammates-service
npm install
cd ..
```

---

### 4. Configure Environment Variables

#### Root Server Configuration (`.env.local`):
Create a `.env.local` file in the root directory:
```env
# MongoDB Connection
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/huddle?retryWrites=true&w=majority

# Authentication Secrets
JWT_SECRET=super_secret_jwt_key_12345
NEXTAUTH_SECRET=super_secret_nextauth_key_12345
NEXTAUTH_URL=http://localhost:3000

# Base URLs
NEXT_PUBLIC_BASE_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000

# AI Concierge Microservice URL
AI_SERVICE_URL=http://localhost:5000

# Groq API Configuration (for Server 1 fallback)
GROQ_API_KEY=gsk_your_groq_api_key_here

# Nodemailer / Gmail SMTP Configuration
GOOGLE_ACCOUNT_USER=your_email@gmail.com
GOOGLE_ACCOUNT_PASS=your_16_character_gmail_app_password
GOOGLE_ACCOUNT_APP_NAME="Huddle by Microland"
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_gmail_app_password
EMAIL_HOST=smtp.gmail.com
```

#### AI Microservice Configuration (`ai-teammates-service/.env`):
Create a `.env` file inside `ai-teammates-service/`:
```env
PORT=5000
MAIN_SERVER_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000

# Groq API Configuration
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# Nodemailer Gmail Configuration
GOOGLE_ACCOUNT_USER=your_email@gmail.com
GOOGLE_ACCOUNT_PASS=your_16_character_gmail_app_password
```

---

### 5. Seed Database with Test Accounts & Projects
Run the automated seed script to populate the database with realistic candidates, pre-configured teams, and sample invitations:
```bash
npm run seed
```

#### 🔑 Pre-Seeded Demo Accounts:
| Role | Email | Password | Notable Skills |
|---|---|---|---|
| **Team Lead** | `lead@huddle.dev` | `password123` | React Native, Next.js, Groq API, MongoDB |
| **Mobile Dev** | `priya.patel@huddle.dev` | `password123` | React Native, Expo, UI/UX, Mobile Dev |
| **AI Engineer** | `rohan.verma@huddle.dev` | `password123` | Groq API, LangChain.js, Python, ML |
| **DevOps / Cloud**| `ananya.iyer@huddle.dev` | `password123` | Docker, GCP, CI/CD, Linux, Kubernetes |
| **Full Stack** | `aarav.sharma@huddle.dev`| `password123` | React, Next.js, Node.js, TypeScript |

---

### 6. Start the Servers

Huddle runs with two concurrent processes:

#### Terminal 1 — Start Main Server (Next.js + Socket.io on Port 3000):
```bash
npm run dev
```

#### Terminal 2 — Start AI Microservice (LangChain.js + Groq on Port 5000):
```bash
cd ai-teammates-service
node server.js
```

Open your browser to: **`http://localhost:3000`**

---

## 🧪 Complete End-to-End Testing Walkthrough

Follow this 5-minute testing script to verify all core workflows:

### Step 1: Log In as Team Leader
1. Navigate to `http://localhost:3000/login`.
2. Sign in with:
   - **Email:** `lead@huddle.dev`
   - **Password:** `password123`

---

### Step 2: Build a Team with the AI Concierge
1. Click **"Build a Team"** in the navigation bar (`/createTeam`).
2. Fill in project details:
   - **Project Name:** `SmartHealth Edge AI`
   - **Hackathon:** `Microland Hackathon 2026`
   - **Description:** `Edge IoT telemetry monitor detecting patient vitals anomalies using local LLMs.`
   - **Team Email:** `lead@huddle.dev`
   - **GitHub Link:** `https://github.com/shauryaadi99/Huddle_Microland_hackathon`
3. Click **"🤖 Generate AI Team Architecture Plan"**.
4. The AI returns decomposed **Sub-Teams & Role Breakdowns** (e.g., Frontend, Backend, AI/ML) with skill tags and counts (*"1 needed"*).

---

### Step 3: Find Role-Matched Teammates & Send AI Email with QR
1. On the **Mobile / Frontend** sub-team card, click **"🔍 Find Teammates"**.
2. You are routed to `/teamMates` with the active role banner. Matching candidates are sorted to the top.
3. On a candidate (e.g., *Priya Patel*), click **"Send Mail"**.
4. The modal drafts a personalized invite specifying the role, required skills, and direct join link.
5. Click **"Send Email"**. The email is delivered with the scannable QR code attached, and the invite is automatically recorded in your profile!

---

### Step 4: Scan the QR Code / Open Direct Join Page (`/join/:teamId`)
1. Open an Incognito window and sign in as a candidate (`priya.patel@huddle.dev` / `password123`).
2. Copy the invite link from the email or team chat modal (e.g., `http://localhost:3000/join/<teamId>`).
3. The **Team Invite Landing Page** loads with:
   - Team leader name & avatar.
   - Project description & required skills.
   - Current squad roster.
4. Click **"🚀 Request to Join Team"**.
5. The button instantly confirms: *"Request Sent & Pending Leader Approval ⏳"*.

---

### Step 5: Leader Accepts Request & Enters Team Chat
1. Return to the Team Leader window (`lead@huddle.dev`).
2. Open **Join Requests** (`/profile/joinRequests`).
3. You will see the incoming join request card with the applicant's profile and skills.
4. Click **"Accept"**.
5. Both users now share access to the team chat at `/profile/myTeams/<teamId>`!
6. Click the red **"Invite / QR"** button in the chat header to view the live scannable QR code anytime.

---

### Step 6: Verify Profile Dashboard Activity
1. Go to **Profile** (`/profile`).
2. Verify all 4 activity tabs:
   - **Projects I Built (2):** Shows *Huddle Nexus AI* and *CloudPulse Monitor* with Chat, QR & Link, and Find Mates buttons.
   - **Invitations & Requests Sent:** Lists invitations sent with live status pills (`Joined Squad ✓` or `Delivered via Email & QR ✉️`).
   - **Teams I Joined:** Lists squads you participate in.
   - **Incoming Requests:** Overview of incoming candidate applications.

---

## 📡 Key API Endpoints & Real-Time Events

### REST Endpoints
| Route | Method | Purpose |
|---|---|---|
| `/api/ai/generatePlan` | `POST` | Decomposes project idea into sub-teams and required roles using Groq |
| `/api/createTeam` | `POST` | Creates a new team and returns `teamId` |
| `/api/joinRequest` | `GET`, `POST` | Validates membership status and processes public join applications |
| `/api/profile/activity`| `GET` | Aggregates user's built projects, sent invitations, and incoming requests |
| `/api/profile/myTeams` | `GET`, `POST` | Returns team roster, messages, links, and workspace details |
| `/api/sendEmail` | `POST` | Sends transactional HTML email with attached QR code and logs invitation |
| `/api/teamMates` | `POST` | Fetches candidate pool for talent discovery |
| `/api/viewTeam` | `GET` | Fetches team preview details for public `/join/:teamId` landing page |

### Real-Time Socket Events (`server.mjs`)
| Event Name | Direction | Payload | Description |
|---|---|---|---|
| `apply-to-join` | Client ➔ Server | `{ teamId, recieverId, myId, myName }` | Emits candidate join application |
| `applied-to-join`| Server ➔ Client | `{ status, message }` | Confirms application submission |
| `accept-alert` | Client ➔ Server | `{ reqId, teamId, senderId, recieverId }`| Accepts candidate into team |
| `get_join_alerts`| Client ➔ Server | `{ userId }` | Fetches pending inbound join requests |
| `get_alerts` | Server ➔ Client | `{ data: [...] }` | Delivers real-time notifications to leader |
| `send-message` | Client ➔ Server | `{ teamId, message, sender }` | Broadcasts real-time chat messages |

---

## 🛡️ Reliability & Security Measures

- **No Double-Hashing:** Fixed Mongoose `pre("save")` hook to prevent credential lockouts during seeding.
- **Non-Blocking SMTP Failover:** In `server.mjs`, email delivery errors are non-blocking so join requests are always saved to MongoDB and delivered to the leader via socket even if an external email service lags.
- **Duplicate Prevention:** Atomic database checks prevent duplicate join applications or duplicate team entries.
- **Role Isolation:** Team leader permissions ensure only the project creator can edit team details, delete squads, or approve members.

---

## 👥 Hackathon Team & Acknowledgements

Developed with ❤️ for **Microland Hackathon 2026**.

- **Repository:** [https://github.com/shauryaadi99/Huddle_Microland_hackathon](https://github.com/shauryaadi99/Huddle_Microland_hackathon)
- **Lead Developer:** Shaurya Verma ([@shauryaadi99](https://github.com/shauryaadi99))
- **Powered by:** Microland, Google Antigravity, Groq, and LangChain.js

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
