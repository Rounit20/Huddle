"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGithub,
} from "@fortawesome/free-brands-svg-icons";
import {
  faEnvelope,
  faMapMarkerAlt,
  faCalendarAlt,
  faUser,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
import EmailModal from "@/components/EmailModal";

function getInitials(name) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function formatJoinDate(dateStr) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  } catch { return ""; }
}

export default function TeammateCard({ userId, name, bio, email, githubID, skills = [], country, joinedOn, currentUser, teamContext }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const visibleSkills = showAllSkills ? skills : skills.slice(0, 5);
  const extraCount = skills.length - 5;

  return (
    <>
      <div
        className="flex flex-col gap-4 p-5 rounded-md transition-all duration-200 group"
        style={{
          backgroundColor: "#111111",
          border: "1px solid #2A2A2A",
          borderLeft: "3px solid #E8001D",
          width: "300px",
          minHeight: "260px",
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.borderColor = "rgba(232,0,29,0.4)";
          e.currentTarget.style.borderLeftColor = "#E8001D";
          e.currentTarget.style.boxShadow = "0 0 24px rgba(232,0,29,0.08)";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.borderColor = "#2A2A2A";
          e.currentTarget.style.borderLeftColor = "#E8001D";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {/* Header: Avatar + Name */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded flex items-center justify-center font-bold text-sm flex-shrink-0"
            style={{
              backgroundColor: "rgba(232,0,29,0.15)",
              border: "1px solid rgba(232,0,29,0.3)",
              color: "#E8001D",
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            {getInitials(name)}
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className="font-semibold text-white text-sm truncate"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {name}
            </span>
            {country && (
              <span className="flex items-center gap-1 text-xs" style={{ color: "#5A5A5A" }}>
                <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[10px]" />
                {country}
              </span>
            )}
          </div>
        </div>

        {/* Bio */}
        {bio && (
          <p
            className="text-xs leading-relaxed line-clamp-2"
            style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
          >
            {bio}
          </p>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="text-xs px-2 py-0.5 rounded"
                style={{
                  backgroundColor: "#1A1A1A",
                  border: "1px solid #2A2A2A",
                  color: "#A0A0A0",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                {skill}
              </span>
            ))}
            {!showAllSkills && extraCount > 0 && (
              <button
                onClick={() => setShowAllSkills(true)}
                className="text-xs px-2 py-0.5 rounded transition-colors"
                style={{
                  backgroundColor: "rgba(232,0,29,0.08)",
                  border: "1px solid rgba(232,0,29,0.2)",
                  color: "#E8001D",
                }}
              >
                +{extraCount} more
              </button>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-2" style={{ borderTop: "1px solid #1A1A1A" }}>
          <div className="flex items-center gap-3">
            {joinedOn && (
              <span className="flex items-center gap-1 text-xs" style={{ color: "#5A5A5A" }}>
                <FontAwesomeIcon icon={faCalendarAlt} className="text-[10px]" />
                {formatJoinDate(joinedOn)}
              </span>
            )}
            {githubID && (
              <a
                href={githubID.startsWith("http") ? githubID : `https://github.com/${githubID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm transition-colors"
                style={{ color: "#5A5A5A" }}
                onMouseOver={(e) => (e.currentTarget.style.color = "#FFFFFF")}
                onMouseOut={(e) => (e.currentTarget.style.color = "#5A5A5A")}
                onClick={(e) => e.stopPropagation()}
                title="View GitHub"
              >
                <FontAwesomeIcon icon={faGithub} />
              </a>
            )}
          </div>

          {isSent ? (
            <span
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded font-medium cursor-default"
              style={{
                color: "#00C46A",
                border: "1px solid rgba(0,196,106,0.4)",
                backgroundColor: "rgba(0,196,106,0.1)",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              <FontAwesomeIcon icon={faCheck} className="text-[11px]" />
              Sent ✓
            </span>
          ) : (
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded font-medium transition-all duration-150"
              style={{
                color: "#E8001D",
                border: "1px solid rgba(232,0,29,0.3)",
                backgroundColor: "rgba(232,0,29,0.05)",
                fontFamily: "'Inter', sans-serif",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(232,0,29,0.15)";
                e.currentTarget.style.borderColor = "#E8001D";
                e.currentTarget.style.boxShadow = "0 0 12px rgba(232,0,29,0.2)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(232,0,29,0.05)";
                e.currentTarget.style.borderColor = "rgba(232,0,29,0.3)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <FontAwesomeIcon icon={faEnvelope} className="text-[11px]" />
              Send Email
            </button>
          )}
        </div>
      </div>

      <EmailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSent={() => setIsSent(true)}
        teammate={{ _id: userId, id: userId, name, email, skills }}
        currentUser={currentUser}
        teamContext={teamContext}
      />
    </>
  );
}
