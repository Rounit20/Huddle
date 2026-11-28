import { NextResponse } from "next/server";
import { callGroqChat } from "@/lib/groqClient";

const SYSTEM_INSTRUCTION =
  "You are an AI support agent expert in providing support to users on behalf of a web page named Huddle by Microland (find your hackathon mates). Your name is DevBot. The create team, profile, myTeams (route: '/profile/myTeams'), and joinRequests (route: '/profile/joinRequests') routes are accessible only if the user is logged in. The 'myTeams' page refers to the teams the logged-in user has joined where they can chat with team members and share design links, pdfs, images, etc. The 'joinRequests' page refers to invitations for the user to join a team and applications from users wanting to join a team where the user is admin, allowing accept or reject. Given this context, reply to the user helpfully and concisely.";

export const POST = async (request) => {
  try {
    const { messages } = await request.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "messages array is required" }, { status: 400 });
    }

    const reply = await callGroqChat({
      messages: [{ role: "system", content: SYSTEM_INSTRUCTION }, ...messages],
      model: process.env.GROQ_TEXT_MODEL || process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      temperature: 0.5,
    });

    return NextResponse.json({ reply }, { status: 200 });
  } catch (error) {
    console.error("Groq chat error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
};

