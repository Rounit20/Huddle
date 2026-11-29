# Deploying Huddle by Microland on Railway

This repository runs as **two persistent Node.js services** (plus an external **MongoDB Atlas** database and **Groq** API key):

1. **Main Web & Socket.io App** (repo root `/` — `server.mjs`, Next.js + Socket.io)
2. **AI Teammates Microservice** (`ai-teammates-service/` — standalone Express + LangChain/Groq service)

> **Why Railway (and not Vercel serverless)?**
> `server.mjs` runs a custom HTTP server with stateful **Socket.io** connections (`onlineUsers` map and live chat/notification rooms), which requires a persistent Node.js / Docker runtime rather than serverless functions.

---

## 1. Prerequisites

- A [Railway](https://railway.com) account connected to your GitHub repo (`shauryaadi99/Huddle_Microland_hackathon`).
- A **MongoDB Atlas** cluster URI (`MONGO_URI`).
- A **Groq** API key (`GROQ_API_KEY`).
- *(Optional)* Gmail SMTP credentials (`EMAIL_USER` / `EMAIL_PASS` and `GOOGLE_ACCOUNT_USER` / `GOOGLE_ACCOUNT_PASS`) for invite & password-reset emails.
- *(Optional)* A **Convex** deployment URL (`NEXT_PUBLIC_CONVEX_URL`) for file uploads in team chat.

---

## 2. Create Service 1 — `huddle-web` (Root Directory: `/`)

1. In Railway, click **New Project → Deploy from GitHub Repo** and select this repository.
2. Keep **Root Directory** as `/` (default). Railway will automatically pick up `railway.json` and `Dockerfile`.
3. Under **Networking**, click **Generate Domain** (for example: `https://huddle-web-production.up.railway.app`).
4. Under **Variables**, add:

| Variable | Value / Notes |
|---|---|
| `NODE_ENV` | `production` |
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Long random secret string |
| `NEXTAUTH_SECRET` | Long random secret string |
| `NEXTAUTH_URL` | `https://<your-web-domain>` |
| `NEXT_PUBLIC_BASE_URL` | `https://<your-web-domain>` |
| `PUBLIC_APP_URL` | `https://<your-web-domain>` |
| `GROQ_API_KEY` | Your Groq API key (`gsk_...`) |
| `AI_SERVICE_URL` | `http://ai-teammates-service.railway.internal:5000` *(or Service 2 public URL)* |
| `GOOGLE_ACCOUNT_USER` | *(Optional)* Gmail address |
| `GOOGLE_ACCOUNT_PASS` | *(Optional)* 16-char Gmail App Password |
| `EMAIL_USER` | *(Optional)* Same Gmail address |
| `EMAIL_PASS` | *(Optional)* Same App Password |
| `EMAIL_HOST` | `smtp.gmail.com` |
| `NEXT_PUBLIC_CONVEX_URL` | *(Optional)* Your Convex deployment URL |

> **Important for `NEXT_PUBLIC_*` variables:** Next.js inlines `NEXT_PUBLIC_BASE_URL` (and other `NEXT_PUBLIC_*` vars) at Docker build time. Once you generate your Railway domain, set `NEXT_PUBLIC_BASE_URL` and trigger a **Redeploy** so client links and metadata use your live domain.

---

## 3. Create Service 2 — `ai-teammates-service` (Root Directory: `ai-teammates-service`)

1. Inside the same Railway project, click **+ Create → GitHub Repo** and select the same repository again.
2. Open the new service's **Settings → Source → Root Directory** and set it to `ai-teammates-service`.
3. Railway will automatically use `ai-teammates-service/railway.json` and `ai-teammates-service/Dockerfile`.
4. *(Optional)* Generate a public domain if you also want to access the standalone AI microservice UI directly.
5. Under **Variables**, add:

| Variable | Value / Notes |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `MAIN_SERVER_URL` | `http://<web-service-private-domain>:3000` *(or `https://<your-web-domain>`)* |
| `PUBLIC_APP_URL` | `https://<your-web-domain>` |
| `GROQ_API_KEY` | Your Groq API key (`gsk_...`) |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` |
| `GOOGLE_ACCOUNT_USER` | *(Optional)* Gmail address |
| `GOOGLE_ACCOUNT_PASS` | *(Optional)* 16-char Gmail App Password |

---

## 4. Seed Demo Data (Optional)

Once `MONGO_URI` is set and Service 1 is deployed, you can populate demo users and teams either locally with `.env.local` pointing at your Atlas cluster or via Railway CLI:

```bash
npm run seed
```

---

## 5. Local Container Smoke Test (Optional)

If you have Docker installed locally, you can run both production containers together using:

```bash
docker compose up --build
```
