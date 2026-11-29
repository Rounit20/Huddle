"use client";

import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTimes,
  faEnvelope,
  faCopy,
  faCheck,
  faPaperPlane,
  faExternalLinkAlt,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";

export default function EmailModal({ isOpen, onClose, teammate, currentUser, teamContext, onSent }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !teammate) return;

    const targetRole = teamContext?.role || "Team Contributor";
    const projectName = teamContext?.projectName || "our hackathon project";
    const hackathonName = teamContext?.hackathonName || "Microland Hackathon";
    const roleSkills = Array.isArray(teamContext?.skills)
      ? teamContext.skills.join(", ")
      : (teamContext?.skills || "");
    const timeline = teamContext?.timeline || "the event duration";
    const teamSize = teamContext?.teamSize || "3";
    const description = teamContext?.description || "";
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3001";
    const joinUrl =
      teamContext?.joinUrl ||
      (teamContext?.teamId
        ? `${origin}/join/${teamContext.teamId}`
        : `${origin}/teams`);

    // Match candidate skills against target role skills
    const targetSkillList = Array.isArray(teamContext?.skills)
      ? teamContext.skills
      : typeof teamContext?.skills === "string"
      ? teamContext.skills.split(",").map((s) => s.trim())
      : [];

    const matched = (teammate.skills || []).filter((s) =>
      targetSkillList.some(
        (ts) => ts.toLowerCase() === s.toLowerCase() || s.toLowerCase().includes(ts.toLowerCase())
      )
    );

    const skillHighlight =
      matched.length > 0
        ? matched.slice(0, 3).join(", ")
        : (teammate.skills || []).slice(0, 3).join(", ") || "your technical expertise";

    setSubject(`Invite to join ${projectName} as ${targetRole} 🚀 (@ ${hackathonName})`);
    setBody(
      `Hi ${teammate.name},\n\nI reviewed your profile on Huddle and was really impressed by your experience with ${skillHighlight}.\n\nWe are building "${projectName}" for ${hackathonName} — ${
        description || "an ambitious hackathon project"
      }.\n\nBased on our architectural plan, we have a dedicated sub-team opening for a ${targetRole} focusing on ${
        roleSkills || "core development"
      }. Given your background, we believe you would be an exceptional fit to lead this module!\n\nProject Overview:\n• Target Role: ${targetRole}\n• Required Skills: ${
        roleSkills || "Full Stack"
      }\n• Timeline: ${timeline}\n• Team Size: ${teamSize} members\n\nDirect Join Link: ${joinUrl}\n(A scannable public QR code is also attached with this email so you can scan it directly from your phone).\n\nWould you be interested in joining our squad? Looking forward to building something awesome together!\n\nBest regards,\n${
        currentUser?.name || "Team Lead"
      }`
    );
  }, [isOpen, teammate, currentUser, teamContext]);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!teammate?.email) {
      toast.error("No email address found for this teammate.");
      return;
    }
    setSending(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch("/api/sendEmail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          to: teammate.email,
          toName: teammate.name,
          toId: teammate._id || teammate.id,
          subject,
          body,
          fromName: currentUser?.name || "MicroLand Team Builder",
          fromId: currentUser?.id,
          role: teamContext?.role || "Developer",
          teamId: teamContext?.teamId,
          joinUrl: teamContext?.joinUrl,
        }),
      });
      clearTimeout(timeoutId);

      let data = {};
      try {
        data = await res.json();
      } catch {
        throw new Error(`Server response error (${res.status})`);
      }

      if (!res.ok) throw new Error(data.error || "Failed to send");

      if (data.warning) {
        toast.info(data.message || `Invitation created for ${teammate.name}!`, { autoClose: 4500 });
      } else {
        toast.success(`Email sent to ${teammate.name}!`);
      }

      if (onSent) onSent();
      onClose();
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === "AbortError") {
        toast.error("Email server request timed out. You can use 'Gmail' or 'Copy' to send directly.");
      } else {
        toast.error(err.message || "Failed to send email");
      }
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopied(true);
      toast.success("Email copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleGmail = () => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(teammate.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.85)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-2xl rounded-md flex flex-col max-h-[90vh]"
        style={{ backgroundColor: "#111111", border: "1px solid #2A2A2A" }}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between p-5"
          style={{ borderBottom: "1px solid #2A2A2A" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded flex items-center justify-center"
              style={{ backgroundColor: "rgba(232,0,29,0.1)", border: "1px solid rgba(232,0,29,0.2)" }}
            >
              <FontAwesomeIcon icon={faEnvelope} style={{ color: "#E8001D", fontSize: "0.85rem" }} />
            </div>
            <div>
              <h2
                className="text-base font-semibold text-white"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Send Collaboration Invite
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="text-xs" style={{ color: "#5A5A5A" }}>
                  To: {teammate?.name} · {teammate?.email}
                </span>
                {teamContext?.role && (
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: "rgba(232,0,29,0.15)",
                      border: "1px solid rgba(232,0,29,0.3)",
                      color: "#E8001D",
                    }}
                  >
                    Role: {teamContext.role}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded transition-colors"
            style={{ color: "#5A5A5A", backgroundColor: "#1A1A1A", border: "1px solid #2A2A2A" }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#E8001D"; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#5A5A5A"; }}
          >
            <FontAwesomeIcon icon={faTimes} className="text-sm" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {/* Subject */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
            >
              Subject
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-sm px-3 py-2.5 rounded outline-none transition-colors"
              style={{
                backgroundColor: "#1A1A1A",
                border: "1px solid #2A2A2A",
                color: "#FFFFFF",
                fontFamily: "'Inter', sans-serif",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
              onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            />
          </div>

          {/* Body */}
          <div className="flex flex-col gap-1.5 flex-1">
            <label
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
            >
              Message (editable)
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full text-sm px-3 py-3 rounded outline-none resize-none transition-colors"
              style={{
                backgroundColor: "#1A1A1A",
                border: "1px solid #2A2A2A",
                color: "#FFFFFF",
                fontFamily: "'Inter', sans-serif",
                lineHeight: "1.7",
                minHeight: "280px",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
              onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            />
          </div>

          {/* Skill match preview */}
          {teammate?.skills?.length > 0 && (
            <div
              className="p-3 rounded flex flex-wrap gap-2 items-center"
              style={{ backgroundColor: "#0A0A0A", border: "1px solid #2A2A2A" }}
            >
              <span className="text-xs" style={{ color: "#5A5A5A" }}>Their skills:</span>
              {teammate.skills.slice(0, 8).map((skill) => (
                <span
                  key={skill}
                  className="text-xs px-2 py-0.5 rounded"
                  style={{ backgroundColor: "#1A1A1A", border: "1px solid #2A2A2A", color: "#A0A0A0" }}
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div
          className="flex flex-col sm:flex-row gap-3 p-5"
          style={{ borderTop: "1px solid #2A2A2A" }}
        >
          <button
            onClick={handleSend}
            disabled={sending}
            className="flex-1 py-2.5 rounded-md font-semibold text-white text-sm flex items-center justify-center gap-2 transition-all"
            style={{
              background: sending ? "#2A2A2A" : "linear-gradient(135deg, #E8001D, #FF4444)",
              cursor: sending ? "not-allowed" : "pointer",
              fontFamily: "'Inter', sans-serif",
              boxShadow: !sending ? "0 4px 16px rgba(232,0,29,0.3)" : "none",
            }}
          >
            <FontAwesomeIcon icon={sending ? faSpinner : faPaperPlane} className={sending ? "animate-spin" : ""} />
            {sending ? "Sending..." : "Send Email"}
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all"
            style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#1A1A1A", fontFamily: "'Inter', sans-serif" }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
          >
            <FontAwesomeIcon icon={copied ? faCheck : faCopy} style={{ color: copied ? "#00C46A" : undefined }} />
            {copied ? "Copied!" : "Copy"}
          </button>

          <button
            onClick={handleGmail}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all"
            style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#1A1A1A", fontFamily: "'Inter', sans-serif" }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
          >
            <FontAwesomeIcon icon={faExternalLinkAlt} />
            Gmail
          </button>
        </div>
      </div>
    </div>
  );
}
