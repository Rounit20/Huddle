"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import LoadingComponent from "../loading";
import TeammateCard from "@/components/TeammateCard";
import Footer from "@/components/Footer";
import { useCreds } from "@/hooks/useCreds";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faRotate,
  faFilter,
  faUsers,
  faFaceMeh,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";

const cardStyle = { backgroundColor: "#111111", border: "1px solid #2A2A2A", borderRadius: "8px" };
const inputStyle = {
  backgroundColor: "#1A1A1A",
  border: "1px solid #2A2A2A",
  borderRadius: "6px",
  color: "#FFFFFF",
  padding: "0.55rem 0.9rem",
  fontSize: "0.875rem",
  outline: "none",
  fontFamily: "'Inter', sans-serif",
  transition: "border-color 0.15s ease",
};

function TeamMatesContent() {
  const searchParams = useSearchParams();
  const { user, isLoading } = useCreds();
  const [loading, setLoading] = useState(true);
  const [teamMates, setTeamMates] = useState([]);
  const [allTeamMates, setAllTeamMates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [countries, setCountries] = useState([]);
  const [teamContext, setTeamContext] = useState(null);
  const [userTeams, setUserTeams] = useState([]);

  // Auto-fetch user's teams to bind teamId if not present
  useEffect(() => {
    if (user?.id) {
      fetch(`/api/profile/myTeams?id=${user.id}`)
        .then((res) => (res.ok ? res.json() : []))
        .then((teams) => {
          if (Array.isArray(teams) && teams.length > 0) {
            setUserTeams(teams);
            setTeamContext((prev) => {
              if (prev && prev.teamId) return prev;
              const primary = teams[0];
              return {
                role: prev?.role || "Developer",
                skills: prev?.skills || primary.skills || [],
                projectName: prev?.projectName || primary.name,
                hackathonName: prev?.hackathonName || primary.hackathonName,
                description: prev?.description || primary.description,
                timeline: prev?.timeline || "24 Hours",
                teamSize: prev?.teamSize || 3,
                teamEmail: prev?.teamEmail || primary.email,
                teamId: primary._id,
              };
            });
          }
        })
        .catch(() => {});
    }
  }, [user]);

  // Read team context from query parameters or sessionStorage
  useEffect(() => {
    const role = searchParams.get("role");
    const skills = searchParams.get("skills");
    const projectName = searchParams.get("projectName");
    const hackathonName = searchParams.get("hackathonName");
    const description = searchParams.get("description");
    const timeline = searchParams.get("timeline");
    const teamSize = searchParams.get("teamSize");
    const teamEmail = searchParams.get("teamEmail");
    const teamId = searchParams.get("teamId");

    let context = null;
    if (role || skills || projectName) {
      context = {
        role: role || "Developer",
        skills: skills ? skills.split(",").map((s) => s.trim()) : [],
        projectName: projectName || "Hackathon Project",
        hackathonName: hackathonName || "Microland Hackathon",
        description: description || "",
        timeline: timeline || "24 Hours",
        teamSize: teamSize || 3,
        teamEmail: teamEmail || "",
        teamId: teamId || "",
      };
    } else if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem("huddle_team_context");
        if (saved) context = JSON.parse(saved);
      } catch (e) {}
    }

    if (context) {
      setTeamContext(context);
    }
  }, [searchParams]);

  const sortTeammatesByRoleSkills = (usersList, ctx) => {
    if (!ctx || !ctx.skills || ctx.skills.length === 0) return usersList;
    const targetSkills = ctx.skills.map((s) => s.toLowerCase());

    return [...usersList].sort((a, b) => {
      const aMatches = (a.skills || []).filter((s) =>
        targetSkills.some((ts) => ts === s.toLowerCase() || s.toLowerCase().includes(ts))
      ).length;
      const bMatches = (b.skills || []).filter((s) =>
        targetSkills.some((ts) => ts === s.toLowerCase() || s.toLowerCase().includes(ts))
      ).length;
      return bMatches - aMatches;
    });
  };

  const fetchTeammates = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/teamMates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user?.id }),
      });
      if (!resp.ok) throw new Error("Failed to fetch teammates");
      const data = await resp.json();
      const users = data.users || [];
      const sorted = sortTeammatesByRoleSkills(users, teamContext);
      setTeamMates(sorted);
      setAllTeamMates(users);
      const uniqueCountries = [...new Set(users.map((u) => u.country).filter(Boolean))].sort();
      setCountries(uniqueCountries);
    } catch (err) {
      setTeamMates([]);
      setAllTeamMates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && user) fetchTeammates();
    if (!user && !isLoading) setLoading(false);
  }, [isLoading, user]);

  // Re-sort if teamContext changes
  useEffect(() => {
    if (allTeamMates.length > 0 && teamContext) {
      const sorted = sortTeammatesByRoleSkills(allTeamMates, teamContext);
      setTeamMates(sorted);
    }
  }, [teamContext]);

  const handleSearch = (e) => {
    e && e.preventDefault();
    let filtered = [...allTeamMates];
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.skills?.some((s) => s.toLowerCase().includes(term)) ||
          u.name?.toLowerCase().includes(term) ||
          u.bio?.toLowerCase().includes(term)
      );
    }
    if (countryFilter) {
      filtered = filtered.filter((u) => u.country === countryFilter);
    }
    if (teamContext) {
      filtered = sortTeammatesByRoleSkills(filtered, teamContext);
    }
    setTeamMates(filtered);
  };

  const handleReset = () => {
    setSearchTerm("");
    setCountryFilter("");
    if (teamContext) {
      setTeamMates(sortTeammatesByRoleSkills(allTeamMates, teamContext));
    } else {
      setTeamMates(allTeamMates);
    }
  };

  const clearRoleFilter = () => {
    setTeamContext(null);
    if (typeof window !== "undefined") sessionStorage.removeItem("huddle_team_context");
    setTeamMates(allTeamMates);
  };

  useEffect(() => {
    if (allTeamMates.length > 0) handleSearch();
  }, [countryFilter]);

  if (isLoading || loading) return <LoadingComponent />;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4" style={{ backgroundColor: "#0A0A0A" }}>
        <div className="text-center p-8 rounded-md" style={cardStyle}>
          <FontAwesomeIcon icon={faUsers} className="text-4xl mb-4" style={{ color: "#E8001D" }} />
          <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Sign In to Find Teammates
          </h2>
          <p className="text-sm mb-6" style={{ color: "#A0A0A0" }}>
            Browse skill-matched teammates and send collaboration invites.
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
              backgroundImage:
                "linear-gradient(#E8001D 1px, transparent 1px), linear-gradient(90deg, #E8001D 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />
          <div className="relative z-10">
            <span
              className="text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-sm border mb-4 inline-block"
              style={{ color: "#E8001D", borderColor: "rgba(232,0,29,0.3)", backgroundColor: "rgba(232,0,29,0.05)" }}
            >
              <FontAwesomeIcon icon={faUsers} className="mr-1" />
              Talent Discovery
            </span>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mt-2 mb-3"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Find Teammates
            </h1>
            <p className="text-base" style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}>
              Connect with skilled developers and invite them to your hackathon squad.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Sub-Team / Role Active Filter Banner */}
          {teamContext?.role && (
            <div
              className="p-4 mb-6 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                backgroundColor: "rgba(232,0,29,0.06)",
                border: "1px solid rgba(232,0,29,0.3)",
                borderLeft: "4px solid #E8001D",
              }}
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs uppercase font-bold tracking-wider" style={{ color: "#E8001D" }}>
                    🎯 Sourcing For Sub-Team Role:
                  </span>
                  <span
                    className="text-xs font-bold px-2.5 py-0.5 rounded text-white"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    {teamContext.role}
                  </span>
                  {teamContext.projectName && (
                    <span className="text-xs" style={{ color: "#A0A0A0" }}>
                      in <strong className="text-white">{teamContext.projectName}</strong>
                    </span>
                  )}
                  {teamContext.teamId && (
                    <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-green-950/70 text-green-400 border border-green-800/50">
                      ⚡ Direct QR Join Link Ready
                    </span>
                  )}
                </div>

                {teamContext.skills && teamContext.skills.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span className="text-xs" style={{ color: "#7A7A7A" }}>Target Skills:</span>
                    {teamContext.skills.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] px-2 py-0.5 rounded font-medium"
                        style={{ backgroundColor: "#1A1A1A", border: "1px solid rgba(0,196,106,0.3)", color: "#00C46A" }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={clearRoleFilter}
                className="text-xs px-3 py-1.5 rounded transition-colors self-start sm:self-auto"
                style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#111111" }}
                onMouseOver={(e) => { e.currentTarget.style.color = "#FFFFFF"; e.currentTarget.style.borderColor = "#E8001D"; }}
                onMouseOut={(e) => { e.currentTarget.style.color = "#A0A0A0"; e.currentTarget.style.borderColor = "#2A2A2A"; }}
              >
                Clear Role Filter
              </button>
            </div>
          )}

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <form onSubmit={handleSearch} className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-xs"
                  style={{ color: "#5A5A5A" }}
                />
                <input
                  type="text"
                  style={{ ...inputStyle, paddingLeft: "2.2rem", width: "100%" }}
                  placeholder="Search by skill, name, or bio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                  onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-md font-semibold text-white text-sm flex items-center gap-2 transition-all"
                style={{
                  background: "linear-gradient(135deg, #E8001D, #FF4444)",
                  fontFamily: "'Inter', sans-serif",
                  whiteSpace: "nowrap",
                }}
              >
                <FontAwesomeIcon icon={faSearch} />
                Search
              </button>
            </form>

            {/* Country filter */}
            <select
              style={{ ...inputStyle, minWidth: "160px" }}
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
              onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            >
              <option value="" style={{ backgroundColor: "#1A1A1A" }}>All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c} style={{ backgroundColor: "#1A1A1A" }}>{c}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-all"
              style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#111111", whiteSpace: "nowrap" }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
            >
              <FontAwesomeIcon icon={faRotate} />
              Reset
            </button>
          </div>

          {/* Results count */}
          {allTeamMates.length > 0 && (
            <p className="text-sm mb-6" style={{ color: "#5A5A5A" }}>
              Showing <span style={{ color: "#E8001D", fontWeight: 600 }}>{teamMates.length}</span> of {allTeamMates.length} teammates
            </p>
          )}

          {/* Grid */}
          {teamMates.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-wrap gap-5 justify-center"
            >
              {teamMates.map((t, index) => (
                <motion.div
                  key={t._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.03, 0.5), duration: 0.4 }}
                >
                  <TeammateCard
                    userId={t._id}
                    name={t.name}
                    bio={t.bio}
                    email={t.email}
                    githubID={t.githubID}
                    skills={t.skills}
                    country={t.country}
                    joinedOn={t.createdAt}
                    currentUser={user}
                    teamContext={teamContext}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
              <FontAwesomeIcon icon={faFaceMeh} className="text-5xl" style={{ color: "#2A2A2A" }} />
              <h3
                className="text-xl font-semibold"
                style={{ color: "#5A5A5A", fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {allTeamMates.length === 0 ? "No teammates found on the platform yet." : "No matches for your search."}
              </h3>
              {allTeamMates.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-sm px-4 py-2 rounded-md transition-all"
                  style={{ color: "#E8001D", border: "1px solid rgba(232,0,29,0.3)", backgroundColor: "rgba(232,0,29,0.05)" }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default function TeamMatesPage() {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <TeamMatesContent />
    </Suspense>
  );
}
