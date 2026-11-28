/**
 * Bridge service to communicate with Server 1 (find-your-hackathonmates)
 * Includes a rich fallback candidate database for offline testing & demos
 */

const MAIN_SERVER_URL = process.env.MAIN_SERVER_URL || "http://localhost:3000";

// Mock candidate pool representative of real hackathon participants
const MOCK_CANDIDATES = [
  {
    _id: "usr_001",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    country: "India",
    githubID: "aarav-codes",
    bio: "Full stack dev passionate about Next.js, Node.js and real-time WebSockets.",
    skills: ["React", "Next.js", "Node.js", "MongoDB", "TypeScript", "TailwindCSS"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Aarav"
  },
  {
    _id: "usr_002",
    name: "Priya Patel",
    email: "priya.patel@example.com",
    country: "India",
    githubID: "priyapatel-dev",
    bio: "Mobile app developer specializing in React Native, Expo, and slick UI micro-interactions.",
    skills: ["React Native", "Mobile Development", "JavaScript", "UI/UX", "TailwindCSS"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Priya"
  },
  {
    _id: "usr_003",
    name: "Rohan Verma",
    email: "rohan.verma@example.com",
    country: "India",
    githubID: "rohanv-ai",
    bio: "AI Engineer building with LLMs, Gemini API, Python, and RAG architectures.",
    skills: ["AI", "Gemini API", "Python", "Prompt Engineering", "Machine Learning", "FastAPI"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Rohan"
  },
  {
    _id: "usr_004",
    name: "Ananya Iyer",
    email: "ananya.iyer@example.com",
    country: "India",
    githubID: "ananya-cloud",
    bio: "DevOps & Cloud enthusiast. Docker, Kubernetes, CI/CD, and GCP infrastructure.",
    skills: ["DevOps", "Cloud", "Docker", "GCP", "Linux", "Node.js"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Ananya"
  },
  {
    _id: "usr_005",
    name: "Devansh Mehta",
    email: "devansh.mehta@example.com",
    country: "India",
    githubID: "devansh-backend",
    bio: "Backend specialist with heavy focus on Express, MongoDB aggregations, and high concurrency.",
    skills: ["Node.js", "Express", "MongoDB", "Backend", "REST APIs", "Redis"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Devansh"
  },
  {
    _id: "usr_006",
    name: "Sneha Mukherjee",
    email: "sneha.m@example.com",
    country: "India",
    githubID: "sneha-design",
    bio: "Product designer & Frontend dev bridging the gap between Figma and interactive React UI.",
    skills: ["UI/UX", "Figma", "React", "CSS", "Frontend", "User Research"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Sneha"
  },
  {
    _id: "usr_007",
    name: "Vikram Rathore",
    email: "vikram.rathore@example.com",
    country: "India",
    githubID: "vikram-hack",
    bio: "5x Hackathon winner. Full-stack generalist who moves fast and ships polished products.",
    skills: ["React Native", "Next.js", "Node.js", "Full Stack", "Firebase", "Testing"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Vikram"
  },
  {
    _id: "usr_008",
    name: "Kavya Sundaram",
    email: "kavya.s@example.com",
    country: "India",
    githubID: "kavya-ml",
    bio: "NLP and Generative AI researcher. Fine-tuning models, evaluation benchmarks, and prompts.",
    skills: ["AI", "Python", "Machine Learning", "Gemini API", "Prompt Engineering"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Kavya"
  },
  {
    _id: "usr_009",
    name: "Arjun Nair",
    email: "arjun.nair@example.com",
    country: "India",
    githubID: "arjun-native",
    bio: "Cross-platform mobile developer. React Native, Flutter, and Android Java.",
    skills: ["React Native", "JavaScript", "Mobile Development", "Mobile UI", "REST APIs"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Arjun"
  },
  {
    _id: "usr_010",
    name: "Meera Sen",
    email: "meera.sen@example.com",
    country: "India",
    githubID: "meera-architect",
    bio: "System design & API architect. Database indexing, microservices, and security.",
    skills: ["MongoDB", "Express", "Backend", "REST APIs", "Node.js", "System Design"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Meera"
  },
  {
    _id: "usr_011",
    name: "Karan Malhotra",
    email: "karan.m@example.com",
    country: "India",
    githubID: "karan-dev",
    bio: "Web developer with an eye for micro-animations and accessible Tailwind components.",
    skills: ["React", "CSS", "TailwindCSS", "Next.js", "JavaScript"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Karan"
  },
  {
    _id: "usr_012",
    name: "Tanvi Saxena",
    email: "tanvi.s@example.com",
    country: "India",
    githubID: "tanvi-pitch",
    bio: "Technical product manager, UI designer, and pitch deck presenter.",
    skills: ["Figma", "UI/UX", "Product Management", "Pitch", "Testing"],
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Tanvi"
  }
];

/**
 * Fetch candidates from Server 1 or use the fallback pool
 */
export async function fetchCandidatesFromServer1(skills = []) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(`${MAIN_SERVER_URL}/api/teamMates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "ai_service_query" }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      if (data.users && data.users.length > 0) {
        return data.users;
      }
    }
  } catch (err) {
    // Expected when Server 1 is not running concurrently
    // console.log("Main Server 1 offline, using candidate pool");
  }

  return MOCK_CANDIDATES;
}

/**
 * Match and rank candidates for a specific architectural role
 */
export function rankCandidatesForRole(candidates, role) {
  const targetSkills = [
    ...(role.skills || []),
    ...(role.requiredSkills || []),
    ...(role.recommendedStack || [])
  ].map(s => s.toLowerCase());

  return candidates.map(candidate => {
    const candidateSkills = (candidate.skills || []).map(s => s.toLowerCase());
    
    // Calculate overlap
    const matched = candidateSkills.filter(cs => 
      targetSkills.some(ts => ts.includes(cs) || cs.includes(ts))
    );

    const matchRatio = targetSkills.length > 0 
      ? Math.min(100, Math.round((matched.length / Math.max(2, targetSkills.length / 2)) * 100))
      : 70;

    // Minimum sensible score for relevant candidates
    const score = Math.max(matchRatio, matched.length * 28);
    const normalizedScore = Math.min(98, Math.max(45, score));

    return {
      ...candidate,
      matchScore: normalizedScore,
      matchedSkills: candidate.skills.filter(s => 
        targetSkills.some(ts => ts.includes(s.toLowerCase()) || s.toLowerCase().includes(ts))
      ),
      matchRationale: matched.length > 0 
        ? `Matched on ${matched.slice(0, 3).join(", ")}`
        : `Strong general foundation in ${candidate.skills.slice(0, 2).join(", ")}`
    };
  })
  .sort((a, b) => b.matchScore - a.matchScore)
  .slice(0, 12); // Return top 10-12 matching candidates
}
