"use client";

import { useState, useRef } from "react";
import { toast } from "react-toastify";
import Footer from "@/components/Footer";
import { useCreds } from "@/hooks/useCreds";
import { useRouter } from "next/navigation";
import { checkGithubUrlExists } from "@/lib/checkValidGithubId";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBrain,
  faPlus,
  faRotate,
  faCheckCircle,
  faRocket,
  faChevronRight,
  faLightbulb,
  faCode,
  faPeopleGroup,
  faCalendar,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from "framer-motion";
import AILoadingSpinner from "@/components/AILoadingSpinner";

const TIMELINES = [
  "1 Day", "2 Days", "1 Week", "2 Weeks",
  "1 Month", "3 Months", "6 Months", "Custom",
];

const cardStyle = {
  backgroundColor: "#111111",
  border: "1px solid #2A2A2A",
  borderRadius: "8px",
};

const inputStyle = {
  width: "100%",
  backgroundColor: "#1A1A1A",
  border: "1px solid #2A2A2A",
  borderRadius: "6px",
  color: "#FFFFFF",
  padding: "0.6rem 0.9rem",
  fontSize: "0.9rem",
  outline: "none",
  fontFamily: "'Inter', sans-serif",
  transition: "border-color 0.15s ease",
};

function FormInput({ label, icon, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2"
        style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
      >
        {icon && <FontAwesomeIcon icon={icon} className="text-[#E8001D] text-[10px]" />}
        {label}
      </label>
      {children}
    </div>
  );
}

function MarkdownRenderer({ content }) {
  if (!content) return null;
  const html = content
    .replace(/^## (.+)$/gm, '<h2 style="color:#FFFFFF;font-family:Space Grotesk,sans-serif;font-size:1.1rem;font-weight:700;margin:1.2rem 0 0.5rem;border-bottom:1px solid #2A2A2A;padding-bottom:0.4rem">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 style="color:#E8001D;font-family:Space Grotesk,sans-serif;font-size:0.9rem;font-weight:600;margin:1rem 0 0.3rem;text-transform:uppercase;letter-spacing:0.05em">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#FFFFFF">$1</strong>')
    .replace(/^- (.+)$/gm, '<li style="color:#A0A0A0;font-size:0.875rem;margin:0.3rem 0;padding-left:0.5rem">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, '<ul style="list-style:none;padding:0;margin:0.3rem 0">$&</ul>')
    .replace(/^(?!<[h|u|l])(.+)$/gm, '<p style="color:#A0A0A0;font-size:0.875rem;margin:0.4rem 0;line-height:1.6">$1</p>');
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function CreateTeam() {
  const router = useRouter();
  const { user, isLoading } = useCreds();

  // Form state
  const [projectName, setProjectName] = useState("");
  const [hackathonName, setHackathonName] = useState("");
  const [description, setDescription] = useState("");
  const [teamEmail, setTeamEmail] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [teamSize, setTeamSize] = useState(3);
  const [timeline, setTimeline] = useState("1 Week");
  const [techStack, setTechStack] = useState([]);
  const [techInput, setTechInput] = useState("");

  // AI output state
  const [aiPlan, setAiPlan] = useState(null);
  const [subTeams, setSubTeams] = useState([]);
  const [suggestedRoles, setSuggestedRoles] = useState([]);
  const [suggestedSkills, setSuggestedSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [planGenerated, setPlanGenerated] = useState(false);

  const rightPanelRef = useRef(null);

  if (!user && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4" style={{ backgroundColor: "#0A0A0A" }}>
        <div className="text-center p-8 rounded-md" style={cardStyle}>
          <FontAwesomeIcon icon={faPeopleGroup} className="text-4xl mb-4" style={{ color: "#E8001D" }} />
          <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Sign In Required
          </h2>
          <p className="text-sm mb-6" style={{ color: "#A0A0A0" }}>
            You need to be logged in to create a team.
          </p>
          <a
            href="/login"
            className="inline-block px-6 py-2.5 rounded-md font-semibold text-white text-sm"
            style={{ background: "linear-gradient(135deg, #E8001D, #FF4444)" }}
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  const addTechTag = (val) => {
    const trimmed = val.trim();
    if (trimmed && !techStack.includes(trimmed)) {
      setTechStack((prev) => [...prev, trimmed]);
    }
    setTechInput("");
  };

  const removeTech = (tech) => setTechStack((prev) => prev.filter((t) => t !== tech));
  const toggleSkill = (skill) =>
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );

  const handleGeneratePlan = async () => {
    if (!projectName || !description) {
      toast.error("Project name and description are required.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/generatePlan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectName, description, techStack, teamSize, timeline, hackathonName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate plan");
      setAiPlan(data.plan);
      setSubTeams(data.subTeams || []);
      setSuggestedRoles(data.suggestedRoles || []);
      setSuggestedSkills(data.suggestedSkills || []);
      setSelectedSkills(data.suggestedSkills || []);
      setPlanGenerated(true);
      toast.success("AI plan generated!");
      setTimeout(() => rightPanelRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      toast.error(err.message || "Failed to generate plan");
    } finally {
      setAiLoading(false);
    }
  };

  const handleFindTeammatesForRole = (subTeam) => {
    const roleName = subTeam.role || subTeam.name || "Developer";
    const roleSkills = Array.isArray(subTeam.skills) ? subTeam.skills.join(",") : "";
    const params = new URLSearchParams({
      role: roleName,
      skills: roleSkills,
      projectName: projectName || "My Hackathon Project",
      hackathonName: hackathonName || "Microland Hackathon",
      description: description || "",
      timeline: timeline || "24 Hours",
      teamSize: teamSize || 3,
      teamEmail: teamEmail || "",
    });

    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "huddle_team_context",
        JSON.stringify({
          role: roleName,
          skills: subTeam.skills || [],
          projectName: projectName || "My Hackathon Project",
          hackathonName: hackathonName || "Microland Hackathon",
          description: description || "",
          timeline: timeline || "24 Hours",
          teamSize: teamSize || 3,
          teamEmail: teamEmail || "",
        })
      );
    }

    router.push(`/teamMates?${params.toString()}`);
  };

  const handleSubmit = async () => {
    if (!projectName || !hackathonName || !teamEmail || !githubLink) {
      toast.error("Please fill all required fields.");
      return;
    }
    if (selectedSkills.length < 3) {
      toast.error("Please select at least 3 skills for the team.");
      return;
    }

    setSubmitting(true);
    const tId = toast.loading("Creating your team...");
    try {
      const isValidGithub = await checkGithubUrlExists(githubLink);
      if (!isValidGithub || !githubLink.includes("github.com")) {
        throw new Error("Invalid GitHub link.");
      }

      const res = await fetch("/api/createTeam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: projectName,
          hackathonName,
          email: teamEmail,
          members: [{ name: user.name, id: user.id }],
          admin: user.id,
          links: [{ name: "Github Link", link: githubLink }],
          description,
          skills: selectedSkills,
        }),
      });

      if (res.status === 201) {
        toast.update(tId, { render: "Team created successfully!", type: "success", isLoading: false, autoClose: 2000, closeButton: true });
        router.refresh();
        router.push("/profile/myTeams");
      } else {
        const err = await res.json();
        throw new Error(err.message || "Something went wrong");
      }
    } catch (error) {
      toast.update(tId, { render: error.message, type: "error", isLoading: false, autoClose: 3000, closeButton: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="min-h-screen" style={{ backgroundColor: "#0A0A0A" }}>
        {/* Page Header */}
        <div
          className="relative py-12 px-6 text-center overflow-hidden"
          style={{ borderBottom: "1px solid #2A2A2A" }}
        >
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "linear-gradient(#E8001D 1px, transparent 1px), linear-gradient(90deg, #E8001D 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />
          <div className="relative z-10">
            <span
              className="text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-sm border mb-4 inline-block"
              style={{ color: "#E8001D", borderColor: "rgba(232,0,29,0.3)", backgroundColor: "rgba(232,0,29,0.05)" }}
            >
              <FontAwesomeIcon icon={faBrain} className="mr-1" />
              AI-Powered
            </span>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mt-2 mb-3"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Build Your Team with AI
            </h1>
            <p className="text-base" style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}>
              Describe your project and let AI generate a full plan — then find the right teammates.
            </p>
          </div>
        </div>

        {/* Two-panel layout */}
        <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">
          {/* LEFT PANEL — Input Form */}
          <div className="flex-1 flex flex-col gap-5">
            <div className="p-6 rounded-md flex flex-col gap-5" style={cardStyle}>
              <h2
                className="text-lg font-semibold text-white flex items-center gap-2"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                <FontAwesomeIcon icon={faCode} style={{ color: "#E8001D" }} />
                Project Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput label="Project Name *" icon={faRocket}>
                  <input
                    style={inputStyle}
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. HealthTrack AI"
                    onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                    onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                    required
                  />
                </FormInput>

                <FormInput label="Hackathon Name" icon={faRocket}>
                  <input
                    style={inputStyle}
                    value={hackathonName}
                    onChange={(e) => setHackathonName(e.target.value)}
                    placeholder="e.g. Microland Hackathon"
                    onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                    onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                  />
                </FormInput>
              </div>

              <FormInput label="Project Description *">
                <textarea
                  style={{ ...inputStyle, height: "120px", resize: "vertical" }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what your project does, the problem it solves, and your vision..."
                  onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                  onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                  maxLength={500}
                  required
                />
                <span className="text-xs" style={{ color: "#5A5A5A" }}>{description.length}/500</span>
              </FormInput>

              {/* Tech Stack */}
              <FormInput label="Tech Stack" icon={faCode}>
                <div
                  className="flex flex-wrap gap-2 p-2 rounded-md min-h-[46px]"
                  style={{ backgroundColor: "#1A1A1A", border: "1px solid #2A2A2A" }}
                >
                  {techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium"
                      style={{ backgroundColor: "rgba(232,0,29,0.1)", border: "1px solid rgba(232,0,29,0.3)", color: "#E8001D" }}
                    >
                      {tech}
                      <button
                        onClick={() => removeTech(tech)}
                        className="ml-0.5 hover:text-white transition-colors leading-none"
                        aria-label={`Remove ${tech}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    style={{
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      color: "#FFFFFF",
                      fontSize: "0.85rem",
                      minWidth: "100px",
                      flex: 1,
                      fontFamily: "'Inter', sans-serif",
                    }}
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addTechTag(techInput);
                      }
                    }}
                    onBlur={() => techInput && addTechTag(techInput)}
                    placeholder={techStack.length === 0 ? "Type tech and press Enter... (React, Python...)" : "Add more..."}
                  />
                </div>
                <span className="text-xs" style={{ color: "#5A5A5A" }}>Press Enter or comma to add each technology</span>
              </FormInput>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput label="Team Size" icon={faPeopleGroup}>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setTeamSize((p) => Math.max(1, p - 1))}
                      className="w-8 h-8 rounded flex items-center justify-center font-bold text-white transition-colors"
                      style={{ backgroundColor: "#1A1A1A", border: "1px solid #2A2A2A" }}
                      onMouseOver={(e) => (e.currentTarget.style.borderColor = "#E8001D")}
                      onMouseOut={(e) => (e.currentTarget.style.borderColor = "#2A2A2A")}
                    >
                      −
                    </button>
                    <span
                      className="text-xl font-bold w-8 text-center"
                      style={{ color: "#E8001D", fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {teamSize}
                    </span>
                    <button
                      onClick={() => setTeamSize((p) => Math.min(20, p + 1))}
                      className="w-8 h-8 rounded flex items-center justify-center font-bold text-white transition-colors"
                      style={{ backgroundColor: "#1A1A1A", border: "1px solid #2A2A2A" }}
                      onMouseOver={(e) => (e.currentTarget.style.borderColor = "#E8001D")}
                      onMouseOut={(e) => (e.currentTarget.style.borderColor = "#2A2A2A")}
                    >
                      +
                    </button>
                    <span className="text-sm" style={{ color: "#5A5A5A" }}>members</span>
                  </div>
                </FormInput>

                <FormInput label="Timeline" icon={faCalendar}>
                  <select
                    style={inputStyle}
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                    onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                  >
                    {TIMELINES.map((t) => (
                      <option key={t} value={t} style={{ backgroundColor: "#1A1A1A" }}>{t}</option>
                    ))}
                  </select>
                </FormInput>
              </div>

              {/* Generate AI Plan Button */}
              <button
                onClick={handleGeneratePlan}
                disabled={aiLoading || !projectName || !description}
                className="w-full py-3.5 rounded-md font-semibold text-white text-sm flex items-center justify-center gap-2 transition-all duration-200"
                style={{
                  background: aiLoading || !projectName || !description
                    ? "#2A2A2A"
                    : "linear-gradient(135deg, #E8001D, #FF4444)",
                  cursor: aiLoading || !projectName || !description ? "not-allowed" : "pointer",
                  color: aiLoading || !projectName || !description ? "#5A5A5A" : "#FFFFFF",
                  fontFamily: "'Inter', sans-serif",
                  boxShadow: !aiLoading && projectName && description ? "0 4px 20px rgba(232,0,29,0.3)" : "none",
                }}
              >
                <FontAwesomeIcon icon={aiLoading ? faRotate : faBrain} className={aiLoading ? "animate-spin" : ""} />
                {aiLoading ? "Generating Plan..." : planGenerated ? "Regenerate Plan" : "🤖 Generate AI Plan"}
              </button>
            </div>

            {/* Team Contact Details */}
            <div className="p-6 rounded-md flex flex-col gap-4" style={cardStyle}>
              <h2
                className="text-lg font-semibold text-white flex items-center gap-2"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                <FontAwesomeIcon icon={faPeopleGroup} style={{ color: "#E8001D" }} />
                Team Details
              </h2>

              <FormInput label="Team Contact Email *">
                <input
                  type="email"
                  style={inputStyle}
                  value={teamEmail}
                  onChange={(e) => setTeamEmail(e.target.value)}
                  placeholder="team@example.com"
                  onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                  onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                  required
                />
              </FormInput>

              <FormInput label="GitHub Repository Link *">
                <input
                  type="url"
                  style={inputStyle}
                  value={githubLink}
                  onChange={(e) => setGithubLink(e.target.value)}
                  placeholder="https://github.com/username/repo"
                  onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                  onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                  required
                />
              </FormInput>
            </div>
          </div>

          {/* RIGHT PANEL — AI Output */}
          <div ref={rightPanelRef} className="flex-1 flex flex-col gap-5">
            {!planGenerated && !aiLoading && (
              <div
                className="flex flex-col items-center justify-center gap-4 p-12 rounded-md text-center h-80"
                style={cardStyle}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "rgba(232,0,29,0.1)", border: "1px solid rgba(232,0,29,0.2)" }}
                >
                  <FontAwesomeIcon icon={faBrain} className="text-2xl" style={{ color: "#E8001D" }} />
                </div>
                <h3
                  className="text-lg font-semibold text-white"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  AI Plan Appears Here
                </h3>
                <p className="text-sm max-w-xs" style={{ color: "#5A5A5A" }}>
                  Fill in your project details and click "Generate AI Plan" to get a full architecture and implementation plan.
                </p>
              </div>
            )}

            {aiLoading && (
              <div className="p-8 rounded-md" style={cardStyle}>
                <AILoadingSpinner text="Gemini AI is generating your plan..." />
              </div>
            )}

            <AnimatePresence>
              {planGenerated && !aiLoading && (
                <>
                  {/* Architecture Plan */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-md flex flex-col gap-4"
                    style={cardStyle}
                  >
                    <div className="flex items-center justify-between">
                      <h2
                        className="text-lg font-semibold text-white flex items-center gap-2"
                        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      >
                        <FontAwesomeIcon icon={faLightbulb} style={{ color: "#E8001D" }} />
                        Implementation Plan
                      </h2>
                      <button
                        onClick={handleGeneratePlan}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded transition-colors"
                        style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#1A1A1A" }}
                        onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#E8001D"; }}
                        onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
                        title="Regenerate"
                      >
                        <FontAwesomeIcon icon={faRotate} />
                        Regenerate
                      </button>
                    </div>

                    <div
                      className="rounded-md p-5 overflow-y-auto max-h-96"
                      style={{ backgroundColor: "#0A0A0A", border: "1px solid #2A2A2A" }}
                    >
                      <MarkdownRenderer content={aiPlan} />
                    </div>
                  </motion.div>

                  {/* Sub-Teams / Roles Breakdown */}
                  {subTeams.length > 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="p-6 rounded-md flex flex-col gap-4"
                      style={cardStyle}
                    >
                      <div className="flex items-center justify-between">
                        <h2
                          className="text-base font-semibold text-white flex items-center gap-2"
                          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                          <FontAwesomeIcon icon={faPeopleGroup} style={{ color: "#E8001D" }} />
                          Sub-Teams & Role Breakdown
                        </h2>
                        <span className="text-xs text-[#A0A0A0]">
                          Click to source candidates
                        </span>
                      </div>

                      <div className="flex flex-col gap-3">
                        {subTeams.map((st, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
                            style={{
                              backgroundColor: "#161616",
                              border: "1px solid #2A2A2A",
                              borderLeft: "3px solid #E8001D",
                            }}
                          >
                            <div className="flex flex-col gap-1.5 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white text-sm" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                                  {st.role || st.name}
                                </span>
                                <span
                                  className="text-[11px] px-2 py-0.5 rounded font-medium"
                                  style={{
                                    backgroundColor: "rgba(232,0,29,0.1)",
                                    border: "1px solid rgba(232,0,29,0.3)",
                                    color: "#E8001D",
                                  }}
                                >
                                  {st.count || 1} needed
                                </span>
                              </div>

                              {st.description && (
                                <p className="text-xs text-[#A0A0A0] line-clamp-2">
                                  {st.description}
                                </p>
                              )}

                              {st.skills && st.skills.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {st.skills.map((s) => (
                                    <span
                                      key={s}
                                      className="text-[10px] px-1.5 py-0.5 rounded"
                                      style={{ backgroundColor: "#222222", color: "#A0A0A0", border: "1px solid #333333" }}
                                    >
                                      {s}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleFindTeammatesForRole(st)}
                              className="px-3.5 py-2 rounded text-xs font-semibold text-white flex items-center justify-center gap-2 transition-all flex-shrink-0"
                              style={{
                                background: "linear-gradient(135deg, #E8001D, #FF4444)",
                                boxShadow: "0 2px 10px rgba(232,0,29,0.3)",
                              }}
                              onMouseOver={(e) => (e.currentTarget.style.opacity = "0.9")}
                              onMouseOut={(e) => (e.currentTarget.style.opacity = "1")}
                            >
                              <FontAwesomeIcon icon={faSearch} className="text-[11px]" />
                              Find Teammates
                            </button>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : suggestedRoles.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="p-6 rounded-md flex flex-col gap-3"
                      style={cardStyle}
                    >
                      <h2
                        className="text-base font-semibold text-white flex items-center gap-2"
                        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      >
                        <FontAwesomeIcon icon={faPeopleGroup} style={{ color: "#1E6FFF" }} />
                        Team Roles Required
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {suggestedRoles.map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => handleFindTeammatesForRole({ role, skills: suggestedSkills })}
                            className="text-xs px-3 py-1.5 rounded flex items-center gap-1.5 hover:border-[#E8001D] transition-colors"
                            style={{
                              backgroundColor: "rgba(30,111,255,0.1)",
                              border: "1px solid rgba(30,111,255,0.3)",
                              color: "#1E6FFF",
                            }}
                          >
                            <span>{role}</span>
                            <FontAwesomeIcon icon={faSearch} className="text-[10px]" />
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Suggested Skills — selectable */}
                  {suggestedSkills.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="p-6 rounded-md flex flex-col gap-3"
                      style={cardStyle}
                    >
                      <div className="flex items-center justify-between">
                        <h2
                          className="text-base font-semibold text-white flex items-center gap-2"
                          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                          <FontAwesomeIcon icon={faCode} style={{ color: "#00C46A" }} />
                          Required Skills
                          <span className="text-xs font-normal" style={{ color: "#5A5A5A" }}>
                            (click to select/deselect)
                          </span>
                        </h2>
                        <span className="text-xs" style={{ color: "#5A5A5A" }}>
                          {selectedSkills.length} selected
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {suggestedSkills.map((skill) => {
                          const isSelected = selectedSkills.includes(skill);
                          return (
                            <button
                              key={skill}
                              onClick={() => toggleSkill(skill)}
                              className="text-xs px-3 py-1.5 rounded transition-all duration-150 flex items-center gap-1.5"
                              style={
                                isSelected
                                  ? { backgroundColor: "rgba(0,196,106,0.1)", border: "1px solid rgba(0,196,106,0.4)", color: "#00C46A" }
                                  : { backgroundColor: "#1A1A1A", border: "1px solid #2A2A2A", color: "#A0A0A0" }
                              }
                            >
                              {isSelected && <FontAwesomeIcon icon={faCheckCircle} className="text-[10px]" />}
                              {skill}
                            </button>
                          );
                        })}
                      </div>

                      {/* Add custom skill */}
                      <div className="flex gap-2 mt-1">
                        <input
                          id="customSkillInput"
                          style={{ ...inputStyle, flex: 1 }}
                          placeholder="Add custom skill..."
                          onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                          onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              const val = e.target.value.trim();
                              if (val && !suggestedSkills.includes(val)) {
                                setSuggestedSkills((p) => [...p, val]);
                                setSelectedSkills((p) => [...p, val]);
                              }
                              e.target.value = "";
                            }
                          }}
                        />
                        <button
                          onClick={() => {
                            const input = document.getElementById("customSkillInput");
                            const val = input.value.trim();
                            if (val && !suggestedSkills.includes(val)) {
                              setSuggestedSkills((p) => [...p, val]);
                              setSelectedSkills((p) => [...p, val]);
                            }
                            input.value = "";
                          }}
                          className="px-3 py-2 rounded text-sm font-medium text-white transition-all"
                          style={{ backgroundColor: "#1A1A1A", border: "1px solid #2A2A2A" }}
                          onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; }}
                          onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; }}
                        >
                          <FontAwesomeIcon icon={faPlus} className="text-[#E8001D]" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Submit Team */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="p-6 rounded-md"
                    style={cardStyle}
                  >
                    <button
                      onClick={handleSubmit}
                      disabled={submitting || selectedSkills.length < 3}
                      className="w-full py-4 rounded-md font-bold text-white text-base flex items-center justify-center gap-3 transition-all duration-200"
                      style={{
                        background: submitting || selectedSkills.length < 3
                          ? "#2A2A2A"
                          : "linear-gradient(135deg, #E8001D, #FF4444)",
                        cursor: submitting || selectedSkills.length < 3 ? "not-allowed" : "pointer",
                        color: submitting || selectedSkills.length < 3 ? "#5A5A5A" : "#FFFFFF",
                        fontFamily: "'Space Grotesk', sans-serif",
                        boxShadow: !submitting && selectedSkills.length >= 3 ? "0 4px 20px rgba(232,0,29,0.4)" : "none",
                      }}
                    >
                      <FontAwesomeIcon icon={submitting ? faRotate : faRocket} className={submitting ? "animate-spin" : ""} />
                      {submitting ? "Creating Team..." : "Create Team"}
                      {!submitting && <FontAwesomeIcon icon={faChevronRight} className="text-xs" />}
                    </button>
                    {selectedSkills.length < 3 && (
                      <p className="text-xs text-center mt-2" style={{ color: "#5A5A5A" }}>
                        Select at least 3 skills to submit
                      </p>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
