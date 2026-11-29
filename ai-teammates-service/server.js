import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";

import { generateTeamQR } from "./services/qrService.js";
import { decomposeProject, draftInvite } from "./services/langchainService.js";
import { fetchCandidatesFromServer1, rankCandidatesForRole } from "./services/server1Bridge.js";
import { sendInvitationEmail, hasBeenInvited, getTeamSentInvites } from "./services/emailService.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// In-memory store of active teams
const activeTeams = new Map();

/**
 * 1. POST /api/plan-team
 * Creates team & public QR, invokes Gemini for Architecture & Role breakdown,
 * queries Server 1 / DB for candidates, ranks them, and checks invite status.
 */
app.post("/api/plan-team", async (req, res) => {
  try {
    const {
      description,
      techStack,
      membersNeeded = 3,
      timeline = "24 hours",
      teamName = "Hackathon Squad",
      leaderName = "Team Lead",
      leaderEmail = "lead@hackathon.dev"
    } = req.body;

    if (!description || !techStack) {
      return res.status(400).json({ error: "Description and techStack are required." });
    }

    const teamId = "team_" + uuidv4().slice(0, 8);
    const { joinUrl, qrDataUrl } = await generateTeamQR(teamId);

    // 1. LLM Architecture Decomposition via ChatGroq (runs before fetching candidates from Server 1)
    console.log(`[AI Server] Decomposing project tracks via LangChain ChatGroq: "${description.slice(0, 40)}..."`);
    const projectSpec = {
      description,
      techStack,
      membersNeeded: parseInt(membersNeeded) || 3,
      timeline
    };
    const { tracks } = await decomposeProject(projectSpec);

    // 2. Fetch all candidates from Server 1 (POST /api/teamMates or mock pool)
    const allCandidates = await fetchCandidatesFromServer1();

    // 3. For each technical track, match and rank candidates
    const tracksWithCandidates = (tracks || []).map(track => {
      const matchedCandidates = rankCandidatesForRole(allCandidates, track).map(cand => ({
        ...cand,
        isInvited: hasBeenInvited(teamId, cand._id)
      }));

      return {
        name: track.name,
        skills: track.skills,
        description: track.description,
        layerName: track.name,
        architectureRole: track.name,
        recommendedStack: track.skills,
        requiredSkills: track.skills,
        coreResponsibilities: [track.description],
        whyNeeded: track.description,
        candidates: matchedCandidates
      };
    });

    const teamRecord = {
      teamId,
      teamName,
      leaderName,
      leaderEmail,
      description,
      techStack,
      membersNeeded,
      timeline,
      joinUrl,
      qrDataUrl,
      createdAt: new Date().toISOString()
    };

    activeTeams.set(teamId, teamRecord);

    return res.json({
      success: true,
      team: teamRecord,
      tracks: tracksWithCandidates,
      roles: tracksWithCandidates,
      architecturePlan: {
        summary: `Project decomposed into ${tracks.length} core technical tracks.`,
        layersCount: tracks.length
      }
    });
  } catch (err) {
    console.error("[AI Server] Error in /api/plan-team:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

/**
 * 2. POST /api/generate-draft
 * Calls LLM to craft a personalized outreach draft for a candidate based on role & architecture
 */
app.post("/api/generate-draft", async (req, res) => {
  try {
    const { teamId, candidate, role, projectInfo, joinUrl } = req.body;

    if (!candidate || !projectInfo) {
      return res.status(400).json({ error: "Candidate and projectInfo are required." });
    }

    const track = {
      name: role?.name || role?.architectureRole || role?.layerName || "Core Contributor",
      skills: role?.skills || role?.recommendedStack || role?.requiredSkills || [],
      description: role?.description || role?.whyNeeded || "Project module development"
    };

    const draft = await draftInvite(
      candidate,
      {
        ...projectInfo,
        joinUrl: joinUrl || `${process.env.PUBLIC_APP_URL || "http://localhost:3001"}/join/${teamId}`
      },
      track
    );

    return res.json({
      success: true,
      draft
    });
  } catch (err) {
    console.error("[AI Server] Error generating draft:", err);
    return res.status(500).json({ error: err.message });
  }
});

/**
 * 3. POST /api/send-invite
 * Dispatches the invitation email, marks candidate as invited (tick mark state)
 */
app.post("/api/send-invite", async (req, res) => {
  try {
    const {
      teamId,
      candidateId,
      candidateEmail,
      candidateName,
      subject,
      body,
      joinUrl,
      qrDataUrl
    } = req.body;

    if (!teamId || !candidateId || !candidateEmail || !body) {
      return res.status(400).json({ error: "Missing required invitation fields." });
    }

    const result = await sendInvitationEmail({
      teamId,
      candidateId,
      candidateEmail,
      candidateName,
      subject,
      body,
      joinUrl,
      qrDataUrl
    });

    return res.json({
      success: true,
      candidateId,
      ...result
    });
  } catch (err) {
    console.error("[AI Server] Error sending invite:", err);
    return res.status(400).json({ error: err.message });
  }
});

/**
 * 4. GET /api/team-status/:teamId
 * Retrieve sent invites and current team state
 */
app.get("/api/team-status/:teamId", (req, res) => {
  const { teamId } = req.params;
  const team = activeTeams.get(teamId);
  const sentInvites = getTeamSentInvites(teamId);

  return res.json({
    team: team || null,
    sentCount: sentInvites.length,
    sentInvites
  });
});

/**
 * 5. GET /api/health
 */
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", service: "ai-teammates-service", port: PORT });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 AI Teammates Concierge Server running on port ${PORT}`);
  console.log(`👉 Web Interface: http://localhost:${PORT}`);
  console.log(`📡 Connected Main Server: ${process.env.MAIN_SERVER_URL || "http://localhost:3001"}`);
  console.log(`====================================================`);
});
