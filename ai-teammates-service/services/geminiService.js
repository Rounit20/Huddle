import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Intelligent Agentic Project & Architecture Decomposer
 * Breaks down project vision into roles, deliverables, and specific tech stacks
 */
export async function decomposeProjectArchitecture({ description, techStack, membersNeeded, timeline }) {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
You are an expert Hackathon Technical Architect and Engineering Lead.
Analyze the following hackathon project proposal and break it down into a modular technical architecture and precise team roles.

Project Description: "${description}"
User's Preferred Tech Stack: "${techStack}"
Target Team Members Needed: ${membersNeeded}
Timeline: "${timeline}"

Respond strictly with a valid JSON object matching this schema (NO markdown formatting or extra text outside JSON):
{
  "projectSummary": "Brief technical summary of the project architecture",
  "architecturalLayers": [
    {
      "layerName": "e.g., Frontend & Native Mobile",
      "architectureRole": "e.g., Lead Mobile & Frontend Engineer",
      "headcount": 1,
      "recommendedStack": ["React Native", "Expo", "TailwindCSS"],
      "coreResponsibilities": [
        "Develop mobile UI and native biometric auth",
        "Implement QR scanner and responsive views"
      ],
      "requiredSkills": ["React Native", "JavaScript", "Mobile Development", "UI/UX"],
      "whyNeeded": "Crucial for delivering native mobile experience within the ${timeline} deadline."
    }
  ]
}

Ensure the number of architectural layers corresponds approximately to the ${membersNeeded} members requested.
`;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed.architecturalLayers && Array.isArray(parsed.architecturalLayers)) {
        return parsed;
      }
    } catch (err) {
      console.warn("Gemini API call failed or timed out. Falling back to intelligent heuristic decomposition.", err.message);
    }
  }

  // Intelligent Heuristic Fallback (Always reliable offline during hackathons)
  return fallbackArchitectureDecomposition({ description, techStack, membersNeeded, timeline });
}

function fallbackArchitectureDecomposition({ description, techStack, membersNeeded, timeline }) {
  const stackLower = (techStack || "").toLowerCase();
  const descLower = (description || "").toLowerCase();

  const isMobile = stackLower.includes("native") || stackLower.includes("flutter") || descLower.includes("mobile") || descLower.includes("android") || descLower.includes("ios");
  const isAI = stackLower.includes("gemini") || stackLower.includes("openai") || stackLower.includes("python") || stackLower.includes("ai") || descLower.includes("ai") || descLower.includes("agent");

  const layers = [];

  // Track 1: Client / Frontend
  layers.push({
    layerName: isMobile ? "Hybrid Mobile & Native Shell" : "Frontend Web Experience",
    architectureRole: isMobile ? "Mobile & Frontend Engineer" : "Frontend Web Architect",
    headcount: 1,
    recommendedStack: isMobile 
      ? ["React Native", "Expo", "TailwindCSS", "TypeScript"] 
      : ["Next.js", "React", "TailwindCSS", "Framer Motion"],
    coreResponsibilities: [
      isMobile ? "Build hybrid mobile screens & WebView wrappers" : "Construct responsive pages & search filters",
      "Implement QR code display & join flow",
      "Integrate client-side auth & state synchronization"
    ],
    requiredSkills: isMobile 
      ? ["React Native", "React", "JavaScript", "Mobile UI"] 
      : ["React", "Next.js", "CSS", "UI/UX"],
    whyNeeded: `Responsible for visual aesthetics and fluid navigation within the ${timeline} window.`
  });

  // Track 2: Backend & Distributed APIs
  layers.push({
    layerName: "Backend Services & Realtime APIs",
    architectureRole: "Backend & Systems Engineer",
    headcount: 1,
    recommendedStack: ["Node.js", "Express", "MongoDB", "Socket.io"],
    coreResponsibilities: [
      "Design database schema and RESTful API endpoints",
      "Implement real-time messaging and notifications",
      "Handle secure authentication and user matching queries"
    ],
    requiredSkills: ["Node.js", "Express", "MongoDB", "Backend", "REST APIs"],
    whyNeeded: "Provides the backbone for teammates matching, persistent group data, and real-time alerts."
  });

  // Track 3: Agentic AI or Full Stack / Cloud
  if (membersNeeded >= 3 || isAI) {
    layers.push({
      layerName: "Agentic AI Concierge & Workflow Engine",
      architectureRole: "AI/ML Integration Specialist",
      headcount: 1,
      recommendedStack: ["Gemini API", "Python / Node.js", "Prompt Engineering", "Vector Search"],
      coreResponsibilities: [
        "Build bounded Agentic AI workflow for candidate sourcing",
        "Formulate personalized outreach drafts with contextual rationale",
        "Maintain human-in-the-loop trust and approval flows"
      ],
      requiredSkills: ["AI", "Gemini API", "Python", "Prompt Engineering", "Machine Learning"],
      whyNeeded: "Delivers the core competitive agentic feature required by the hackathon criteria."
    });
  }

  // Track 4: Cloud / DevOps / UI Pitch Lead (if 4+ members)
  if (membersNeeded >= 4) {
    layers.push({
      layerName: "DevOps, Security & Product Showcase",
      architectureRole: "Full Stack & Presentation Lead",
      headcount: 1,
      recommendedStack: ["Cloudflare / GCP", "Docker", "Figma", "WebSockets"],
      coreResponsibilities: [
        "Deploy and monitor microservices across cloud hosting",
        "Design polished user interaction flow and pitch assets",
        "Perform end-to-end integration testing and latency benchmarking"
      ],
      requiredSkills: ["DevOps", "Cloud", "Figma", "Full Stack", "Testing"],
      whyNeeded: "Ensures seamless deployment, robust security, and an impactful demo presentation."
    });
  }

  return {
    projectSummary: `A high-performance modular system engineered with ${techStack || "Modern Full Stack"} optimized for rapid ${timeline} hackathon delivery.`,
    architecturalLayers: layers
  };
}

/**
 * Generate a personalized email draft for an identified candidate
 */
export async function generatePersonalizedDraft({ candidate, role, projectInfo, joinUrl }) {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
You are drafting an invitation email on behalf of a hackathon team leader.
Candidate Name: ${candidate.name}
Candidate Skills: ${candidate.skills.join(", ")}
Target Architectural Role: ${role.architectureRole} (${role.layerName})
Target Role Required Tech Stack: ${role.recommendedStack.join(", ")}
Project Description: "${projectInfo.description}"
Timeline: "${projectInfo.timeline}"
Join Link: "${joinUrl}"

Write a concise, compelling, and friendly hackathon invitation email.
Include:
1. Warm greeting using candidate's first name.
2. Exciting 1-2 sentence pitch of the project.
3. Why their skills specifically qualify them for this exact role in the architecture.
4. Call to action to join using the link and mention of the attached QR code.
5. Polite sign-off.

Return JSON format:
{
  "subject": "Email Subject",
  "body": "Email body in clean plain text with appropriate line breaks"
}
`;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed.subject && parsed.body) {
        return parsed;
      }
    } catch (err) {
      console.warn("Gemini draft generation fallback:", err.message);
    }
  }

  // Fallback high-impact draft
  const firstName = (candidate.name || "Teammate").split(" ")[0];
  const matchedSkill = candidate.skills.find(s => 
    role.recommendedStack.some(r => r.toLowerCase().includes(s.toLowerCase())) ||
    role.requiredSkills.some(r => r.toLowerCase().includes(s.toLowerCase()))
  ) || candidate.skills[0] || "your technical expertise";

  return {
    subject: `Join our Hackathon Team as ${role.architectureRole}! 🚀`,
    body: `Hi ${firstName},

I came across your profile and was really impressed by your experience with ${matchedSkill}.

We are building an ambitious project for the hackathon: "${projectInfo.description}".

Based on our architectural plan, we have carved out a key role for a ${role.architectureRole} focusing on ${role.recommendedStack.slice(0, 3).join(", ")}. Your background makes you a fantastic fit to lead this module.

Our timeline is ${projectInfo.timeline}, and we're moving fast!

You can instantly join our team using this direct link:
👉 ${joinUrl}

Or simply scan the QR code included in this invite to send a join request.

Looking forward to building something awesome together!

Best regards,
${projectInfo.leaderName || "Team Lead"}
Team ${projectInfo.teamName || "Founders"}`
  };
}
