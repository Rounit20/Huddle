"use client";

import NotFoundUser from "@/components/not-found-user";
import { useEffect, useState } from "react";
import LoadingComponent from "../loading";
import Team from "@/components/Team";
import Footer from "@/components/Footer";
import { useCreds } from "@/hooks/useCreds";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faRotate, faPeopleGroup } from "@fortawesome/free-solid-svg-icons";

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

export default function Teams() {
  const { user, isLoading } = useCreds();
  const [teamsData, setTeamsData] = useState([]);
  const [allTeamsData, setAllTeamsData] = useState([]);
  const [loading, setLoading] = useState(isLoading || true);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch teams data
  const fetchTeams = async () => {
    try {
      setLoading(true);
      const resp = await fetch(`/api/createTeam?id=${user.id}`, {
        method: "GET",
      });
      if (resp.status !== 200) throw new Error("Failed to fetch teams data.");
      const data = await resp.json();
      setTeamsData(data.teams);
      setAllTeamsData(data.teams);
    } catch (err) {
      setTeamsData([]);
      setAllTeamsData([]);
      console.error("Error fetching teams:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && user) {
      if (allTeamsData.length === 0 || teamsData.length === 0) {
        fetchTeams();
      }
    }

    if (!user && loading) {
      setLoading(false);
    }
  }, [isLoading, user]);

  if (isLoading || loading) {
    return <LoadingComponent />;
  }

  if (!user) {
    return (
      <>
        <NotFoundUser />
        <Footer />
      </>
    );
  }

  const searchTeam = async (ev, value) => {
    ev.preventDefault();

    const data = [...allTeamsData];

    if (value === "") {
      await fetchTeams();
      return;
    }

    const filteredTeam = data.filter(
      (e) =>
        (e.skills &&
          e.skills.some(
            (m) => m.toString().trim().toUpperCase().includes(value.toUpperCase().trim())
          )) ||
        (e.name && e.name.toLowerCase().includes(value.toLowerCase().trim())) ||
        (e.hackathonName && e.hackathonName.toLowerCase().includes(value.toLowerCase().trim()))
    );

    setTeamsData(filteredTeam);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0A0A0A" }}>
      {/* Header */}
      <div className="relative py-12 px-6 text-center overflow-hidden" style={{ borderBottom: "1px solid #2A2A2A" }}>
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
            <FontAwesomeIcon icon={faPeopleGroup} className="mr-1" />
            Discover & Join
          </span>
          <h1
            className="text-4xl md:text-5xl font-bold text-white mt-2 mb-3"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Browse Teams
          </h1>
          <p className="text-base" style={{ color: "#A0A0A0" }}>
            Explore open hackathon teams and apply to join projects matching your skills.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <form
          id="teams_form"
          className="flex flex-wrap gap-3 justify-center items-center mb-10 max-w-xl mx-auto"
          onSubmit={(e) => searchTeam(e, searchTerm)}
        >
          <div className="relative flex-1 min-w-[200px]">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xs"
              style={{ color: "#5A5A5A" }}
            />
            <input
              type="text"
              style={{ ...inputStyle, paddingLeft: "2.2rem" }}
              name="search_teams"
              id="search_teams"
              placeholder="Search by skill, team name, or hackathon..."
              onKeyUp={(e) => setSearchTerm(e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
              onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md font-semibold text-white text-sm transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #E8001D, #FF4444)",
              boxShadow: "0 4px 16px rgba(232,0,29,0.3)",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            Search
          </button>
          <button
            onClick={() => {
              setSearchTerm("");
              fetchTeams();
            }}
            type="button"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm transition-all duration-200"
            style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#111111", fontFamily: "'Inter', sans-serif" }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
          >
            <FontAwesomeIcon icon={faRotate} />
            Reset
          </button>
        </form>

        <div className="w-full flex flex-wrap gap-6 justify-center items-center">
          {teamsData.length ? (
            teamsData.map((t, index) => (
              <Team
                key={index}
                id={t._id}
                hkNm={t.hackathonName}
                index={index}
                desc={t.description}
                email={t.email}
                githubLink={t.links[0]?.link || ""}
                members={t.members}
                admin={t.admin}
                name={t.name}
                skills={t.skills}
              />
            ))
          ) : (
            <div className="text-center w-full py-16">
              <h2 className="text-xl font-semibold mb-2" style={{ color: "#5A5A5A", fontFamily: "'Space Grotesk', sans-serif" }}>
                No teams to display
              </h2>
              <p className="text-sm" style={{ color: "#444" }}>
                Try adjusting your search criteria or create a new team.
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
