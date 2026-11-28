import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

import User from "./src/model/user-model.js";
import Team from "./src/model/team-model.js";
import Request from "./src/model/request-model.js";

// Load environment variables (.env or .env.local)
function loadEnv() {
  const envFiles = [".env.local", ".env"];
  for (const file of envFiles) {
    if (fs.existsSync(file)) {
      try {
        if (typeof process.loadEnvFile === "function") {
          process.loadEnvFile(file);
        } else {
          // Manual fallback parser if running on older node
          const content = fs.readFileSync(file, "utf8");
          content.split("\n").forEach((line) => {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith("#")) {
              const [key, ...vals] = trimmed.split("=");
              if (key && vals.length > 0) {
                process.env[key.trim()] = vals.join("=").replace(/(^["']|["']$)/g, "").trim();
              }
            }
          });
        }
      } catch (e) {
        // Continue
      }
    }
  }
}

loadEnv();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ ERROR: MONGO_URI is missing from .env or .env.local");
  console.error("👉 Please add MONGO_URI to your .env file before running seed.js");
  process.exit(1);
}

const DEFAULT_PASSWORD = "password123";

const SEED_USERS = [
  {
    name: "Shaurya Verma (Team Lead)",
    email: "lead@huddle.dev",
    country: "India",
    githubID: "shauryaadi99",
    bio: "Full Stack Engineer & AI Architect leading team projects at Microland Hackathon.",
    skills: ["React Native", "Next.js", "Node.js", "Groq API", "LangChain.js", "MongoDB"],
    isAdmin: true,
  },
  {
    name: "Aarav Sharma",
    email: "aarav.sharma@huddle.dev",
    country: "India",
    githubID: "aarav-codes",
    bio: "Full-stack developer building real-time collaboration apps with Next.js & Sockets.",
    skills: ["React", "Next.js", "Node.js", "MongoDB", "TypeScript", "TailwindCSS"],
    isAdmin: false,
  },
  {
    name: "Priya Patel",
    email: "priya.patel@huddle.dev",
    country: "India",
    githubID: "priyapatel-dev",
    bio: "Mobile app developer specializing in React Native, Expo, and slick UI micro-interactions.",
    skills: ["React Native", "Mobile Development", "JavaScript", "UI/UX", "TailwindCSS", "Expo"],
    isAdmin: false,
  },
  {
    name: "Rohan Verma",
    email: "rohan.verma@huddle.dev",
    country: "India",
    githubID: "rohanv-ai",
    bio: "AI Engineer building with LLMs, Groq, LangChain, Python, and RAG architectures.",
    skills: ["Groq API", "LangChain.js", "Python", "Prompt Engineering", "Machine Learning", "FastAPI"],
    isAdmin: false,
  },
  {
    name: "Ananya Iyer",
    email: "ananya.iyer@huddle.dev",
    country: "India",
    githubID: "ananya-cloud",
    bio: "DevOps & Cloud enthusiast. Docker, Kubernetes, CI/CD, and GCP infrastructure.",
    skills: ["DevOps", "Cloud", "Docker", "GCP", "Linux", "Node.js", "CI/CD"],
    isAdmin: false,
  },
  {
    name: "Devansh Mehta",
    email: "devansh.mehta@huddle.dev",
    country: "India",
    githubID: "devansh-backend",
    bio: "Backend specialist with heavy focus on Express, MongoDB aggregations, and high concurrency.",
    skills: ["Node.js", "Express", "MongoDB", "Backend", "REST APIs", "Redis", "WebSockets"],
    isAdmin: false,
  },
  {
    name: "Sneha Mukherjee",
    email: "sneha.m@huddle.dev",
    country: "India",
    githubID: "sneha-design",
    bio: "Product designer & Frontend dev bridging the gap between Figma and interactive React UI.",
    skills: ["UI/UX", "Figma", "React", "CSS", "Frontend", "User Research", "TailwindCSS"],
    isAdmin: false,
  },
  {
    name: "Vikram Rathore",
    email: "vikram.rathore@huddle.dev",
    country: "India",
    githubID: "vikram-hack",
    bio: "5x Hackathon winner. Full-stack generalist who moves fast and ships polished products.",
    skills: ["React Native", "Next.js", "Node.js", "Full Stack", "Firebase", "Testing", "TailwindCSS"],
    isAdmin: false,
  },
  {
    name: "Kavya Sundaram",
    email: "kavya.s@huddle.dev",
    country: "India",
    githubID: "kavya-ml",
    bio: "NLP and Generative AI researcher. Fine-tuning models, evaluation benchmarks, and prompts.",
    skills: ["AI", "Python", "Machine Learning", "Groq API", "Prompt Engineering", "LangChain.js"],
    isAdmin: false,
  },
  {
    name: "Arjun Nair",
    email: "bitianjerry18@gmail.com",
    country: "India",
    githubID: "arjun-native",
    bio: "Cross-platform mobile developer. React Native, Flutter, and Android Java.",
    skills: ["React Native", "JavaScript", "Mobile Development", "Mobile UI", "REST APIs", "Expo"],
    isAdmin: false,
  },
  {
    name: "Meera Sen",
    email: "meera.sen@huddle.dev",
    country: "India",
    githubID: "meera-architect",
    bio: "System design & API architect. Database indexing, microservices, and security.",
    skills: ["MongoDB", "Express", "Backend", "REST APIs", "Node.js", "System Design", "Docker"],
    isAdmin: false,
  },
  {
    name: "Karan Malhotra",
    email: "karan.m@huddle.dev",
    country: "India",
    githubID: "karan-dev",
    bio: "Web developer with an eye for micro-animations and accessible Tailwind components.",
    skills: ["React", "CSS", "TailwindCSS", "Next.js", "JavaScript", "Framer Motion"],
    isAdmin: false,
  },
  {
    name: "Tanvi Saxena",
    email: "tanvi.s@huddle.dev",
    country: "India",
    githubID: "tanvi-pitch",
    bio: "Technical product manager, UI designer, and pitch deck presenter.",
    skills: ["Figma", "UI/UX", "Product Management", "Pitch", "Testing", "Wireframing"],
    isAdmin: false,
  },
];

async function seedDatabase() {
  console.log("====================================================");
  console.log("🌱 HUDDLE BY MICROLAND — DATABASE SEEDING ENGINE");
  console.log("====================================================");
  console.log("📡 Connecting to MongoDB...");

  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Successfully connected to MongoDB!\n");

    // 1. Clean existing records for test users and sample teams
    const testEmails = SEED_USERS.map((u) => u.email);
    console.log("🧹 Clearing previous test data...");
    await User.deleteMany({ email: { $in: testEmails } });
    await Team.deleteMany({ hackathonName: "Microland Hackathon 2026" });
    await Request.deleteMany({});
    console.log("✅ Previous test records cleared.\n");

    // 3. Insert Users
    console.log("👥 Seeding candidates and team leaders...");
    const createdUsers = [];
    for (const u of SEED_USERS) {
      const userDoc = new User({
        name: u.name,
        email: u.email,
        country: u.country,
        githubID: u.githubID,
        bio: u.bio,
        skills: u.skills,
        teams: [],
        password: DEFAULT_PASSWORD, // Mongoose pre("save") hook will hash this once
        isAdmin: u.isAdmin || false,
      });
      await userDoc.save();
      createdUsers.push(userDoc);
      console.log(`   + Seeded user: ${u.name} (${u.email}) [${u.skills.slice(0, 3).join(", ")}...]`);
    }

    const leadUser = createdUsers[0];
    const priyaUser = createdUsers[2];
    const rohanUser = createdUsers[3];
    const devanshUser = createdUsers[5];

    // 4. Create Sample Teams for the Hackathon
    console.log("\n🚀 Seeding sample hackathon teams...");

    // Team 1: Huddle Nexus AI
    const team1 = new Team({
      name: "Huddle Nexus AI",
      hackathonName: "Microland Hackathon 2026",
      description: "AI-powered hybrid team builder and medication adherence companion with voice and smart reminders.",
      email: leadUser.email,
      admin: leadUser._id,
      skills: ["React Native", "Next.js", "Node.js", "Groq API", "LangChain.js", "MongoDB"],
      members: [
        { name: leadUser.name, id: leadUser._id },
        { name: priyaUser.name, id: priyaUser._id },
        { name: rohanUser.name, id: rohanUser._id },
      ],
      messages: [
        {
          attachment: { public_id: "init", url: "N/A", name: "none" },
          message: "Welcome to Huddle Nexus AI! Let's build an amazing project for Microland.",
          sentOn: new Date().toLocaleTimeString(),
          sender: { name: leadUser.name, id: leadUser._id },
        },
        {
          attachment: { public_id: "init2", url: "N/A", name: "none" },
          message: "Excited to collaborate! I will start working on the React Native screens.",
          sentOn: new Date().toLocaleTimeString(),
          sender: { name: priyaUser.name, id: priyaUser._id },
        },
      ],
      links: [
        { name: "Figma Wireframes", link: "https://figma.com" },
        { name: "GitHub Repo", link: "https://github.com/shauryaadi99/Huddle-by-Microland" },
      ],
    });
    await team1.save();

    // Team 2: CloudPulse Monitor
    const team2 = new Team({
      name: "CloudPulse Monitor",
      hackathonName: "Microland Hackathon 2026",
      description: "Autonomous server heartbeat, microservice telemetry, and self-healing cloud monitor.",
      email: leadUser.email,
      admin: leadUser._id,
      skills: ["Node.js", "Docker", "GCP", "MongoDB", "Express"],
      members: [
        { name: leadUser.name, id: leadUser._id },
        { name: devanshUser.name, id: devanshUser._id },
      ],
      messages: [
        {
          attachment: { public_id: "init3", url: "N/A", name: "none" },
          message: "CloudPulse setup is initialized. Microservice telemetry endpoints ready.",
          sentOn: new Date().toLocaleTimeString(),
          sender: { name: leadUser.name, id: leadUser._id },
        },
      ],
      links: [
        { name: "Architecture Diagram", link: "https://mermaid.live" },
      ],
    });
    await team2.save();

    // Link teams to users
    await User.findByIdAndUpdate(leadUser._id, { $addToSet: { teams: { $each: [team1._id, team2._id] } } });
    await User.findByIdAndUpdate(priyaUser._id, { $addToSet: { teams: team1._id } });
    await User.findByIdAndUpdate(rohanUser._id, { $addToSet: { teams: team1._id } });
    await User.findByIdAndUpdate(devanshUser._id, { $addToSet: { teams: team2._id } });

    console.log(`   + Seeded team: ${team1.name} (3 members)`);
    console.log(`   + Seeded team: ${team2.name} (2 members)`);

    // 5. Seed Sample Join Request
    console.log("\n📬 Seeding sample join request...");
    const sampleReq = new Request({
      message: "Hey Shaurya, I would love to contribute my React Native & mobile skills to Huddle Nexus AI!",
      sender: { name: createdUsers[9].name, id: createdUsers[9]._id }, // Arjun Nair
      team: { name: team1.name, id: team1._id },
      reciever: { name: leadUser.name, id: leadUser._id },
    });
    await sampleReq.save();
    console.log(`   + Seeded incoming join request from ${createdUsers[9].name} for ${team1.name}`);

    // 6. Seed Sample Sent Invitation
    const sampleSentInvite = new Request({
      message: "Shaurya Verma invited you to join Huddle Nexus AI as Mobile App Developer via Email & QR Code",
      sender: { name: leadUser.name, id: leadUser._id },
      team: { name: team1.name, id: team1._id },
      reciever: { name: priyaUser.name, id: priyaUser._id },
    });
    await sampleSentInvite.save();
    console.log(`   + Seeded sent invitation from ${leadUser.name} to ${priyaUser.name}`);

    console.log("\n====================================================");
    console.log("🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!");
    console.log("====================================================");
    console.log("📊 Summary:");
    console.log(`   • Total Candidates Seeded: ${createdUsers.length}`);
    console.log(`   • Sample Teams Created:    2`);
    console.log(`   • Sample Join Requests:    1`);
    console.log("\n🔑 Demo Team Lead Credentials (for Login):");
    console.log(`   • Email:    ${leadUser.email}`);
    console.log(`   • Password: ${DEFAULT_PASSWORD}`);
    console.log("====================================================");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed with error:", err);
    process.exit(1);
  }
}

seedDatabase();
