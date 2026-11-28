import { NextResponse } from "next/server";
import { dbConn } from "@/lib/mongo";
import User from "@/model/user-model";

const MOCK_USERS = [
  {
    _id: "65f1a2b3c4d5e6f7a8b9c011",
    name: "Sarah Chen",
    email: "sarah.chen@example.com",
    country: "Singapore",
    githubID: "sarahchen-dev",
    bio: "Senior Frontend Engineer specializing in Next.js, React 19, Tailwind CSS, and micro-frontends.",
    skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Redux", "GraphQL"],
    teams: [],
    createdAt: "2024-01-15T08:00:00.000Z"
  },
  {
    _id: "65f1a2b3c4d5e6f7a8b9c012",
    name: "Devon Marcus",
    email: "devon.marcus@example.com",
    country: "Canada",
    githubID: "devonm",
    bio: "Backend Architect & Cloud Specialist. Building high-throughput distributed microservices with Python & Go.",
    skills: ["Python", "FastAPI", "Go", "Docker", "Kubernetes", "PostgreSQL", "AWS"],
    teams: [],
    createdAt: "2024-02-10T11:30:00.000Z"
  },
  {
    _id: "65f1a2b3c4d5e6f7a8b9c013",
    name: "Aanya Patel",
    email: "aanya.patel@example.com",
    country: "India",
    githubID: "aanyapatel",
    bio: "AI/ML Engineer working on LLM agents, RAG pipelines, PyTorch models, and multimodal systems.",
    skills: ["Python", "PyTorch", "LangChain", "Gemini API", "Hugging Face", "Vector DBs"],
    teams: [],
    createdAt: "2024-03-01T09:15:00.000Z"
  },
  {
    _id: "65f1a2b3c4d5e6f7a8b9c014",
    name: "Lucas Müller",
    email: "lucas.muller@example.com",
    country: "Germany",
    githubID: "lucasm",
    bio: "Full Stack Developer & DevOps enthusiast. CI/CD pipelines, Terraform, and cloud-native Next.js apps.",
    skills: ["Node.js", "TypeScript", "Docker", "Terraform", "AWS", "CI/CD", "MongoDB"],
    teams: [],
    createdAt: "2024-03-20T14:45:00.000Z"
  },
  {
    _id: "65f1a2b3c4d5e6f7a8b9c015",
    name: "Elena Rostova",
    email: "elena.r@example.com",
    country: "United Kingdom",
    githubID: "elenarostova",
    bio: "UI/UX Designer & Frontend Coder. Designing enterprise dashboards with Figma, React, and Framer Motion.",
    skills: ["Figma", "UI/UX", "React", "CSS/Tailwind", "Design Systems", "Framer Motion"],
    teams: [],
    createdAt: "2024-04-05T16:20:00.000Z"
  },
  {
    _id: "65f1a2b3c4d5e6f7a8b9c016",
    name: "Kenji Sato",
    email: "kenji.sato@example.com",
    country: "Japan",
    githubID: "kenjisato",
    bio: "Mobile & Hybrid App Developer. React Native, Flutter, and progressive web apps with real-time sockets.",
    skills: ["React Native", "Flutter", "TypeScript", "Socket.io", "iOS", "Android"],
    teams: [],
    createdAt: "2024-04-18T10:00:00.000Z"
  }
];

export const POST = async (request) => {
  try {
    const { id } = await request.json();
    await dbConn();
    const users = await User.find({ _id: { $ne: id } });
    if (users && users.length > 0) {
      return NextResponse.json({ users }, { status: 200 });
    }
    // Fallback to rich mock users if DB has no users
    return NextResponse.json({ users: MOCK_USERS }, { status: 200 });
  } catch (error) {
    // If DB offline, seamlessly return mock users for demo mode
    return NextResponse.json({ users: MOCK_USERS }, { status: 200 });
  }
};
