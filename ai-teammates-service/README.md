# AI Teammates Concierge Service

Standalone Agentic AI Server for Hackathon Teammates Finding, Architecture Decomposition, Public QR Generation, and Human-in-the-Loop Outreach.

## Features

1. **Project & Requirements Ingestion:**
   - Captures `description`, `techStack`, `membersNeeded`, and `timeline`.
2. **Autonomous Group & Public QR Generation:**
   - Generates a unique team ID and public join URL.
   - Generates high-resolution base64 PNG QR code for mobile camera scanning.
3. **Agentic Architecture & Role Decomposition (LLM):**
   - Uses Google Gemini API (with robust heuristic fallback for offline testing) to split the project into 2–4 engineering pillars (e.g., Mobile/Frontend, Backend/Microservices, Agentic AI, DevOps/Presentation).
   - Identifies required skill tags, responsibilities, and time allocations for each role.
4. **Server 1 Candidate Bridge:**
   - Queries Server 1 (`find-your-hackathonmates`) at `http://localhost:3000/api/teamMates`.
   - Includes a rich realistic 12-developer mock database so you can develop and demo even if Server 1 is offline.
   - Computes skill overlap and relevancy score (45%–98%) with rationale tags.
5. **Human-in-the-Loop Email Outreach:**
   - Clicking "Send Mail" triggers an AI-drafted personalized message tailored to the candidate's skills and the specific architectural role.
   - Interactive pop-up allows the team leader to preview and edit before dispatch.
   - Prevents duplicate sending with an instant green tick mark (`Sent ✓`) state.

---

## Quick Start

### 1. Run the Server
From the project root:
```bash
cd ai-teammates-service
npm install
npm run dev
```

The server starts on:
👉 **http://localhost:5000**

### 2. Environment Configuration (`.env`)
```env
PORT=5000
MAIN_SERVER_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key_here # (Optional; works offline with fallback)
```

---

## API Endpoints

- `POST /api/plan-team`
  - Body: `{ description, techStack, membersNeeded, timeline, teamName }`
  - Returns: Team metadata, QR code, architectural tracks, and ranked candidate profiles.

- `POST /api/generate-draft`
  - Body: `{ teamId, candidate, role, projectInfo }`
  - Returns: AI-generated personalized email subject and body.

- `POST /api/send-invite`
  - Body: `{ teamId, candidateId, candidateEmail, candidateName, subject, body, joinUrl, qrDataUrl }`
  - Dispatches email and updates state so duplicate invites cannot be sent.

- `GET /api/team-status/:teamId`
  - Returns status and list of candidates invited for that team.
