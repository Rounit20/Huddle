"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import {
  faCircleCheck,
  faCircleNotch,
  faEnvelope,
  faPeopleGroup,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import CustomAvatar from "./CustomAvatar";
import SkillsCloud from "./SkillsCloud";
import { useCreds } from "@/hooks/useCreds";
import { socket } from "@/lib/socket";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Team({
  id,
  name,
  hkNm,
  desc,
  skills,
  members,
  githubLink,
  admin,
  email,
  index,
}) {
  const [loading, setLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const { user } = useCreds();

  const cleanedSkills = [
    ...new Set(
      skills
        .map((skill) => skill.trim().toLowerCase())
        .filter((skill) => skill !== "")
    ),
  ];

  const handleApply = async () => {
    setLoading(true);

    const data = {
      teamName: name,
      teamId: id,
      recieverId: admin,
      teamEmail: email,
      myId: user.id,
      myName: user.name,
    };

    try {
      socket.emit("apply-to-join", data);
      socket.once("applied-to-join", (resp) => {
        if (resp.status === 200) {
          setLoading(false);
          setApplySuccess(true);
        } else {
          setLoading(false);
          toast.error(resp.message);
        }
      });
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong!");
      setLoading(false);
    }
  };

  return (
    <div
      key={index}
      className="team-card h-[29rem] w-[19rem] m-auto"
    >
      <div
        className="team-card-inner py-7 px-4 flex flex-col gap-4 justify-center items-center rounded-lg"
        style={{
          backgroundColor: "#111111",
          border: "1px solid #2A2A2A",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)",
        }}
      >
        {/* FRONT */}
        <div className="team-card-front flex flex-col gap-3 justify-center items-center">
          <div
            className="p-[2px] rounded-full"
            style={{ background: "linear-gradient(135deg, #E8001D, #FF4444)" }}
          >
            <CustomAvatar name={name} />
          </div>

          <p
            className="text-white font-semibold text-lg tracking-wide text-center"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {name}
          </p>

          <p className="text-xs" style={{ color: "#A0A0A0" }}>
            Hackathon: <span className="font-medium text-white">{hkNm}</span>
          </p>

          <p className="text-xs line-clamp-2 px-2 text-center" style={{ color: "#777777" }}>
            {desc}
          </p>

          <div
            className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full"
            style={{ backgroundColor: "#1A1A1A", color: "#A0A0A0", border: "1px solid #2A2A2A" }}
          >
            <FontAwesomeIcon icon={faPeopleGroup} className="text-[#E8001D]" />
            <span>{members.length} Members</span>
          </div>

          {/* Skills */}
          <div className="mt-2 w-full flex justify-center">
            <SkillsCloud skilsArr={cleanedSkills} />
          </div>

          {/* Hint */}
          <p
            className="text-xs mt-auto flex items-center gap-1 animate-pulse"
            style={{ color: "#E8001D" }}
          >
            Hover to flip <FontAwesomeIcon icon={faArrowRight} className="text-[10px]" />
          </p>
        </div>

        {/* BACK */}
        <div className="team-card-back flex flex-col justify-center items-center">
          <div className="flex flex-col justify-center items-center gap-6">
            <p
              className="text-white font-semibold text-base mb-1"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Ready to collaborate?
            </p>

            {githubLink && (
              <Link
                href={`${githubLink}`}
                target="_blank"
                className="flex justify-center items-center"
              >
                <button
                  className="px-4 py-2.5 w-[11rem] rounded-md text-white text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200"
                  style={{
                    backgroundColor: "#1A1A1A",
                    border: "1px solid #2A2A2A",
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; }}
                  onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; }}
                >
                  <FontAwesomeIcon className="text-lg" icon={faGithub} />
                  GitHub Repo
                </button>
              </Link>
            )}

            <button
              onClick={handleApply}
              title="Request to Join"
              disabled={loading || applySuccess}
              className="flex justify-center items-center gap-2 px-4 py-2.5 w-[11rem] rounded-md text-white text-sm font-semibold transition-all duration-200"
              style={{
                background: applySuccess
                  ? "rgba(0, 196, 106, 0.2)"
                  : "linear-gradient(135deg, #E8001D, #FF4444)",
                border: applySuccess ? "1px solid #00C46A" : "none",
                color: applySuccess ? "#00C46A" : "#FFFFFF",
                boxShadow: !applySuccess ? "0 4px 16px rgba(232,0,29,0.3)" : "none",
                cursor: applySuccess ? "default" : "pointer",
              }}
            >
              {loading ? (
                <>
                  <FontAwesomeIcon icon={faCircleNotch} spin className="text-base" />
                  Applying...
                </>
              ) : applySuccess ? (
                <>
                  <FontAwesomeIcon icon={faCircleCheck} className="text-base text-[#00C46A]" />
                  Applied!
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faEnvelope} className="text-base" />
                  Apply to Join
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
