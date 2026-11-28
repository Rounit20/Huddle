import { NextResponse } from "next/server";
import { callGroqChat } from "@/lib/groqClient";

export const POST = async (request) => {
  try {
    const { projectName, description, techStack, teamSize, timeline, hackathonName } =
      await request.json();

    if (!projectName || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const techStackStr = Array.isArray(techStack) ? techStack.join(", ") : techStack || "Not specified";

    const prompt = `You are an expert software architect and project manager specializing in hackathons.

Given the following project details, break down the project into a comprehensive implementation plan and specific sub-teams (roles, headcounts, required skills).

Project Name: ${projectName}
Description: ${description}
Tech Stack: ${techStackStr}
Team Size: ${teamSize || "3"} members
Timeline: ${timeline || "24 hours"}
Hackathon: ${hackathonName || "Microland Hackathon"}

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{
  "plan": "## Project: ${projectName}\\n\\n### Project Summary\\n[Summary]\\n\\n### Architecture Overview\\n[High-level architecture]\\n\\n### Sub-Teams Breakdown\\n- **Frontend**: [Scope and deliverables]\\n- **Backend**: [Scope and deliverables]\\n- **Deployment**: [Scope and deliverables]",
  "subTeams": [
    {
      "name": "Frontend Track",
      "role": "Frontend Developer",
      "count": 1,
      "skills": ["React", "Next.js", "TailwindCSS"],
      "description": "Build responsive user interface and client screens"
    },
    {
      "name": "Backend Track",
      "role": "Backend Developer",
      "count": 1,
      "skills": ["Node.js", "Express", "MongoDB"],
      "description": "Construct REST APIs, real-time messaging, and data models"
    },
    {
      "name": "Deployment Track",
      "role": "Deployment / DevOps Developer",
      "count": 1,
      "skills": ["Docker", "GCP", "CI/CD"],
      "description": "Handle containerization, hosting, and cloud deployment"
    }
  ],
  "suggestedRoles": ["Frontend Developer", "Backend Developer", "Deployment / DevOps Developer"],
  "suggestedSkills": ["React", "Next.js", "Node.js", "Express", "MongoDB", "Docker"]
}`;

    const responseText = await callGroqChat({
      messages: [{ role: "user", content: prompt }],
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature: 0.3,
    });

    // Strip markdown code blocks if present
    const cleaned = responseText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { plan: responseText };
    }

    // Normalize subTeams
    if (!parsed.subTeams || !Array.isArray(parsed.subTeams) || parsed.subTeams.length === 0) {
      const defaultRoles = [
        {
          name: "Frontend Track",
          role: "Frontend Developer",
          count: 1,
          skills: ["React", "Next.js", "TailwindCSS", "JavaScript"],
          description: "Build responsive client UI and component design",
        },
        {
          name: "Backend Track",
          role: "Backend Developer",
          count: 1,
          skills: ["Node.js", "Express", "MongoDB", "REST APIs"],
          description: "Develop REST APIs, authentication, and database schemas",
        },
        {
          name: "Deployment Track",
          role: "Deployment / DevOps Developer",
          count: 1,
          skills: ["Docker", "GCP", "CI/CD", "Cloud"],
          description: "Configure hosting, microservices, and live deployment",
        },
      ];
      parsed.subTeams = defaultRoles;
    }

    if (!parsed.suggestedRoles || !Array.isArray(parsed.suggestedRoles)) {
      parsed.suggestedRoles = parsed.subTeams.map((s) => s.role || s.name);
    }

    if (!parsed.suggestedSkills || !Array.isArray(parsed.suggestedSkills)) {
      parsed.suggestedSkills = [
        ...new Set(parsed.subTeams.flatMap((s) => s.skills || [])),
      ];
    }

    return NextResponse.json(parsed, { status: 200 });
  } catch (error) {
    console.error("generatePlan error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
};
