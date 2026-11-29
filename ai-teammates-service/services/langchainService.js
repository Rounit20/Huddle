import { ChatGroq } from "@langchain/groq";
import { z } from "zod";

/**
 * Zod Schemas for Structured Outputs
 */
export const DecomposeProjectSchema = z.object({
  tracks: z.array(
    z.object({
      name: z.string().describe("Technical track or role title, e.g. Frontend Engineer"),
      skills: z.array(z.string()).describe("List of required technical skills for this track"),
      description: z.string().describe("Core responsibilities and deliverables for this track"),
    })
  ).describe("Array of decomposed technical tracks for the project"),
});

export const DraftInviteSchema = z.object({
  subject: z.string().describe("Compelling and personalized hackathon email subject line"),
  body: z.string().describe("Personalized email invitation body text"),
});

/**
 * Initialize ChatGroq instance
 */
function getChatGroq() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  return new ChatGroq({
    apiKey,
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.2,
  });
}

/**
 * 1. decomposeProject(spec)
 * Returns: { tracks: [{ name, skills[], description }] }
 * Uses ChatGroq with withStructuredOutput(DecomposeProjectSchema) + 1 retry on malformed output
 */
export async function decomposeProject(spec) {
  const specObj = typeof spec === "string" ? { description: spec } : (spec || {});
  const description = specObj.description || "";
  const techStack = specObj.techStack || "";
  const membersNeeded = specObj.membersNeeded || 3;
  const timeline = specObj.timeline || "24 hours";

  const prompt = `
You are an expert Hackathon Technical Architect.
Decompose the following hackathon project into distinct technical tracks for a team of ${membersNeeded} developers:

Project Description: "${description}"
Preferred Tech Stack: "${techStack}"
Target Team Members: ${membersNeeded}
Timeline: "${timeline}"

Break down the project into approximately ${membersNeeded} distinct, modular technical tracks.
For each track, provide:
- name: clear title of the track/role (e.g. "Frontend Engineer", "Backend Architect")
- skills: array of required programming languages, frameworks, or tools
- description: concise summary of the module responsibilities within the timeline.
`;

  let attempts = 0;
  const maxAttempts = 2; // initial call + 1 retry

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const groq = getChatGroq();
      if (!groq) {
        throw new Error("GROQ_API_KEY is not configured.");
      }

      const structuredLlm = groq.withStructuredOutput(DecomposeProjectSchema);
      const result = await structuredLlm.invoke(prompt);

      // Validate with Zod
      const validated = DecomposeProjectSchema.parse(result);
      if (validated.tracks && validated.tracks.length > 0) {
        return validated;
      }
      throw new Error("Returned tracks array was empty or invalid.");
    } catch (err) {
      console.warn(`[decomposeProject] Attempt ${attempts}/${maxAttempts} failed: ${err.message}`);
      if (attempts >= maxAttempts) {
        console.warn("[decomposeProject] Using fallback heuristic decomposition.");
        return fallbackDecomposeProject(specObj);
      }
    }
  }

  return fallbackDecomposeProject(specObj);
}

/**
 * 2. draftInvite(candidate, project, track)
 * Returns: { subject, body }
 * Uses ChatGroq with withStructuredOutput(DraftInviteSchema) + 1 retry on malformed output
 */
export async function draftInvite(candidate, project, track) {
  const candidateName = candidate?.name || "Teammate";
  const candidateSkills = (candidate?.skills || []).join(", ");
  const trackName = track?.name || "Core Contributor";
  const trackSkills = (track?.skills || []).join(", ");
  const trackDesc = track?.description || "";
  const projectDesc = project?.description || "an exciting hackathon project";
  const timeline = project?.timeline || "Hackathon";
  const joinUrl = project?.joinUrl || `${process.env.PUBLIC_APP_URL || "http://localhost:3001"}/join`;
  const leaderName = project?.leaderName || "Team Lead";

  const prompt = `
You are drafting an invitation email from a hackathon team lead to a prospective teammate.

Candidate:
- Name: ${candidateName}
- Skills: ${candidateSkills}

Target Track / Role:
- Track: ${trackName}
- Required Skills: ${trackSkills}
- Description: ${trackDesc}

Project Context:
- Description: "${projectDesc}"
- Timeline: "${timeline}"
- Join Link: "${joinUrl}"
- Team Lead: "${leaderName}"

Write a concise, compelling invitation email.
Include:
1. Warm greeting using candidate's first name.
2. 1-2 sentence pitch of the project vision.
3. Specific explanation of why their skills make them an ideal fit for the ${trackName} track.
4. Clear call-to-action mentioning the direct join link and scannable public QR code.
5. Friendly sign-off from ${leaderName}.
`;

  let attempts = 0;
  const maxAttempts = 2; // initial call + 1 retry

  while (attempts < maxAttempts) {
    attempts++;
    try {
      const groq = getChatGroq();
      if (!groq) {
        throw new Error("GROQ_API_KEY is not configured.");
      }

      const structuredLlm = groq.withStructuredOutput(DraftInviteSchema);
      const result = await structuredLlm.invoke(prompt);

      // Validate with Zod
      const validated = DraftInviteSchema.parse(result);
      if (validated.subject && validated.body) {
        return validated;
      }
      throw new Error("Returned draft was missing subject or body.");
    } catch (err) {
      console.warn(`[draftInvite] Attempt ${attempts}/${maxAttempts} failed: ${err.message}`);
      if (attempts >= maxAttempts) {
        console.warn("[draftInvite] Using fallback invitation draft.");
        return fallbackDraftInvite(candidate, project, track);
      }
    }
  }

  return fallbackDraftInvite(candidate, project, track);
}

/**
 * Heuristic Fallback for decomposeProject
 */
function fallbackDecomposeProject({ description = "", techStack = "", membersNeeded = 3, timeline = "24 hours" }) {
  const stackLower = techStack.toLowerCase();
  const descLower = description.toLowerCase();

  const isMobile = stackLower.includes("native") || stackLower.includes("flutter") || descLower.includes("mobile");
  const tracks = [];

  // Track 1
  tracks.push({
    name: isMobile ? "Mobile & Frontend Engineer" : "Frontend Web Architect",
    skills: isMobile ? ["React Native", "TailwindCSS", "JavaScript"] : ["React", "Next.js", "TailwindCSS"],
    description: `Build responsive client UI, QR code scanner/display, and client-side interactions for ${timeline}.`
  });

  // Track 2
  tracks.push({
    name: "Backend & Systems Engineer",
    skills: ["Node.js", "Express", "MongoDB", "REST APIs"],
    description: "Design data models, real-time messaging, and candidate matching endpoints."
  });

  // Track 3
  if (membersNeeded >= 3) {
    tracks.push({
      name: "Agentic AI & Integration Specialist",
      skills: ["Groq API", "LangChain.js", "Prompt Engineering", "Python"],
      description: "Implement bounded AI concierge workflows, candidate evaluation, and automated drafting."
    });
  }

  // Track 4
  if (membersNeeded >= 4) {
    tracks.push({
      name: "Cloud, DevOps & Product Lead",
      skills: ["Docker", "GCP", "Figma", "CI/CD"],
      description: "Manage deployment infrastructure, presentation pitch assets, and live demo flows."
    });
  }

  return { tracks };
}

/**
 * Heuristic Fallback for draftInvite
 */
function fallbackDraftInvite(candidate, project, track) {
  const firstName = (candidate?.name || "Teammate").split(" ")[0];
  const matchedSkill = (candidate?.skills || [])[0] || "your technical skills";
  const trackName = track?.name || "Engineering Contributor";
  const joinUrl = project?.joinUrl || `${process.env.PUBLIC_APP_URL || "http://localhost:3001"}/join`;
  const leaderName = project?.leaderName || "Team Lead";

  return {
    subject: `Join our Hackathon Squad as ${trackName}! 🚀`,
    body: `Hi ${firstName},

I reviewed your profile and was really impressed by your experience with ${matchedSkill}.

We are currently building "${project?.description || 'an ambitious hackathon app'}" and our architectural breakdown has a dedicated track for a ${trackName}.

Given the ${project?.timeline || '24 hours'} hackathon deadline, we think your background makes you a fantastic fit to lead this module.

You can accept the invite and join our team right away via this link:
👉 ${joinUrl}

(You can also scan the public QR code attached in this invitation to submit a direct request).

Looking forward to building together!

Best regards,
${leaderName}`
  };
}
