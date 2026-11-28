"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers,
  faTrophy,
  faCode,
  faEnvelope,
  faPaperPlane,
  faCheckCircle,
  faClock,
  faArrowLeft,
  faSignInAlt,
  faUserPlus,
  faComments,
  faShieldAlt,
  faExclamationCircle,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useCreds } from "@/hooks/useCreds";
import CustomAvatar from "@/components/CustomAvatar";
import Footer from "@/components/Footer";
import { socket } from "@/lib/socket";

export default function JoinTeamPage({ params }) {
  // Safe resolution across Next.js 14 and 15 (Promise vs plain object)
  const resolvedParams = params && typeof params.then === "function" ? use(params) : params;
  const teamId = resolvedParams?.teamId;

  const router = useRouter();
  const { user, isLoading: credsLoading } = useCreds();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [team, setTeam] = useState(null);
  const [status, setStatus] = useState({
    isLeader: false,
    isMember: false,
    hasPendingRequest: false,
  });
  const [applicationNote, setApplicationNote] = useState("");
  const [requestSentSuccess, setRequestSentSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Fetch team details and user membership status
  const fetchTeamAndStatus = async () => {
    if (!teamId) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const url = user
        ? `/api/joinRequest?teamId=${teamId}&userId=${user.id}`
        : `/api/viewTeam?id=${teamId}`;

      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 404) {
          setErrorMsg("Team not found or invite link is invalid.");
        } else {
          setErrorMsg("Failed to load team information.");
        }
        setTeam(null);
        return;
      }

      const data = await res.json();
      if (user && data.team) {
        setTeam(data.team);
        setStatus({
          isLeader: data.isLeader,
          isMember: data.isMember,
          hasPendingRequest: data.hasPendingRequest,
        });
      } else {
        setTeam(data);
      }
    } catch (err) {
      console.error("Error loading team invite:", err);
      setErrorMsg("An unexpected error occurred while loading this team invite.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!credsLoading) {
      fetchTeamAndStatus();
    }
  }, [teamId, user, credsLoading]);

  // Handle Join Request submission
  const handleSendJoinRequest = async () => {
    if (!user) {
      router.push(`/login?redirect=/join/${teamId}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/joinRequest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          userId: user.id,
          userName: user.name,
          message:
            applicationNote.trim() ||
            `${user.name} scanned your public QR code / invite link and requested to join ${team.name}!`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request");
      }

      // Also trigger socket notification for real-time delivery
      try {
        const adminId = team.admin?._id || team.admin;
        socket.emit("apply-to-join", {
          teamName: team.name,
          teamId: team._id,
          recieverId: adminId,
          teamEmail: team.email,
          myId: user.id,
          myName: user.name,
        });
      } catch (e) {
        // Socket non-blocking
      }

      setRequestSentSuccess(true);
      setStatus((prev) => ({ ...prev, hasPendingRequest: true }));
      toast.success("Join request sent to the team leader! 🚀");
    } catch (err) {
      toast.error(err.message || "Failed to send join request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (credsLoading || loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center text-white"
        style={{ backgroundColor: "#0A0A0A" }}
      >
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Loading team invite details...</p>
      </div>
    );
  }

  if (errorMsg || !team) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-6 text-white"
        style={{ backgroundColor: "#0A0A0A" }}
      >
        <div
          className="max-w-md w-full p-8 rounded-xl text-center"
          style={{ backgroundColor: "#111111", border: "1px solid #2A2A2A" }}
        >
          <FontAwesomeIcon icon={faExclamationCircle} className="text-red-500 text-5xl mb-4" />
          <h1 className="text-2xl font-bold mb-2">Team Invite Not Found</h1>
          <p className="text-gray-400 text-sm mb-6">
            {errorMsg || "The team you are looking for does not exist or may have been deleted."}
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/teams"
              className="py-3 px-6 rounded-lg font-semibold text-white transition-all text-sm"
              style={{ backgroundColor: "#E8001D" }}
            >
              Browse All Teams
            </Link>
            <Link
              href="/"
              className="py-2.5 px-6 rounded-lg font-medium text-gray-300 hover:text-white transition-all text-sm"
              style={{ backgroundColor: "#1F1F1F" }}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const leaderName = team.admin?.name || "Team Lead";
  const leaderEmail = team.admin?.email || team.email;
  const githubLinkObj = (team.links || []).find((l) =>
    l.name?.toLowerCase().includes("github") || l.link?.includes("github.com")
  );

  return (
    <div className="min-h-screen flex flex-col justify-between text-white" style={{ backgroundColor: "#0A0A0A" }}>
      <ToastContainer theme="dark" position="top-right" autoClose={3000} />

      {/* Top Navigation Bar */}
      <nav
        className="w-full border-b px-6 py-4 flex items-center justify-between"
        style={{ borderColor: "#1F1F1F", backgroundColor: "#0D0D0D" }}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/teams"
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Teams</span>
          </Link>
          <span className="text-gray-600">/</span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider bg-red-950/60 text-red-400 border border-red-800/40">
            Team Invite
          </span>
        </div>

        <Link href="/" className="flex items-center gap-2">
          <span className="font-bold text-lg tracking-tight text-white font-mono">
            HUDDLE <span className="text-xs text-red-500 font-normal">by Microland</span>
          </span>
        </Link>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 flex flex-col gap-6">
        {/* Hero Card */}
        <div
          className="relative overflow-hidden rounded-2xl p-6 md:p-8 border shadow-2xl"
          style={{ backgroundColor: "#111111", borderColor: "#2A2A2A" }}
        >
          {/* Subtle Accent Glow */}
          <div
            className="absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{ backgroundColor: "#E8001D" }}
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-5">
              <div
                className="p-1 rounded-2xl shrink-0"
                style={{ background: "linear-gradient(135deg, #E8001D, #FF4444)" }}
              >
                <CustomAvatar name={team.name} size="large" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-600/20 text-red-400 border border-red-500/30">
                    <FontAwesomeIcon icon={faTrophy} className="mr-1.5" />
                    {team.hackathonName || "Microland Hackathon"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-800 text-neutral-300">
                    <FontAwesomeIcon icon={faUsers} className="mr-1.5" />
                    {(team.members || []).length} Member{(team.members || []).length === 1 ? "" : "s"}
                  </span>
                </div>

                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-2">
                  {team.name}
                </h1>

                <p className="text-gray-300 text-sm md:text-base leading-relaxed max-w-2xl">
                  {team.description || "A collaborative hackathon project built on Huddle."}
                </p>
              </div>
            </div>

            {/* GitHub repo quick link if present */}
            {githubLinkObj && (
              <a
                href={githubLinkObj.link}
                target="_blank"
                rel="noreferrer"
                className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-gray-300 hover:text-white transition-colors"
                style={{ backgroundColor: "#1C1C1C", border: "1px solid #333333" }}
              >
                <FontAwesomeIcon icon={faGithub} className="text-base" />
                <span>GitHub Repository</span>
              </a>
            )}
          </div>
        </div>

        {/* Two-Column Grid: Details & Join Action Box */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column (2 Cols): Roles, Skills, Members */}
          <div className="md:col-span-2 flex flex-col gap-6">
            {/* Skills & Tech Stack */}
            <div
              className="p-6 rounded-xl border"
              style={{ backgroundColor: "#111111", borderColor: "#2A2A2A" }}
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
                <FontAwesomeIcon icon={faCode} className="text-red-500" />
                Required Skills & Tech Stack
              </h2>

              <div className="flex flex-wrap gap-2">
                {(team.skills || []).length > 0 ? (
                  team.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide border transition-all"
                      style={{
                        backgroundColor: "#191919",
                        borderColor: "#333333",
                        color: "#E5E5E5",
                      }}
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-gray-500">No specific skills listed.</p>
                )}
              </div>
            </div>

            {/* Current Squad Roster */}
            <div
              className="p-6 rounded-xl border"
              style={{ backgroundColor: "#111111", borderColor: "#2A2A2A" }}
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
                <FontAwesomeIcon icon={faUsers} className="text-red-500" />
                Current Squad Members
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Team Lead Card */}
                <div
                  className="flex items-center gap-3 p-3 rounded-lg border"
                  style={{ backgroundColor: "#161616", borderColor: "#2D2D2D" }}
                >
                  <CustomAvatar name={leaderName} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-white truncate">{leaderName}</p>
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-red-600/30 text-red-400 border border-red-500/30">
                        Lead
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 truncate">{leaderEmail}</p>
                  </div>
                </div>

                {/* Other Members */}
                {(team.members || [])
                  .filter((m) => {
                    const mId = m.id?._id ? m.id._id.toString() : m.id?.toString();
                    const aId = team.admin?._id ? team.admin._id.toString() : team.admin?.toString();
                    return mId !== aId;
                  })
                  .map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 rounded-lg border"
                      style={{ backgroundColor: "#161616", borderColor: "#242424" }}
                    >
                      <CustomAvatar name={m.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-white truncate">{m.name}</p>
                        <p className="text-xs text-gray-500">Squad Contributor</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Right Column (1 Col): Join Action Box */}
          <div className="md:col-span-1">
            <div
              className="sticky top-6 p-6 rounded-2xl border flex flex-col gap-4 shadow-xl"
              style={{ backgroundColor: "#131313", borderColor: "#2F2F2F" }}
            >
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <FontAwesomeIcon icon={faShieldAlt} className="text-red-500" />
                Team Status & Join
              </h3>

              {/* State 1: User is Not Logged In */}
              {!user && (
                <div className="flex flex-col gap-4">
                  <p className="text-xs text-gray-400 leading-relaxed">
                    You scanned the QR code or used an invite link to join{" "}
                    <strong className="text-white">{team.name}</strong>. Sign in with your Huddle profile to submit your application.
                  </p>

                  <Link
                    href={`/login?redirect=/join/${teamId}`}
                    className="w-full py-3 px-4 rounded-xl font-semibold text-center text-sm text-white flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    <FontAwesomeIcon icon={faSignInAlt} />
                    <span>Sign In to Join</span>
                  </Link>

                  <Link
                    href={`/signup?redirect=/join/${teamId}`}
                    className="w-full py-2.5 px-4 rounded-xl font-medium text-center text-xs text-gray-300 hover:text-white flex items-center justify-center gap-2 transition-all"
                    style={{ backgroundColor: "#1F1F1F", border: "1px solid #333333" }}
                  >
                    <FontAwesomeIcon icon={faUserPlus} />
                    <span>Create New Account</span>
                  </Link>
                </div>
              )}

              {/* State 2: User is Team Leader */}
              {user && status.isLeader && (
                <div className="flex flex-col gap-3">
                  <div
                    className="p-3 rounded-lg border text-xs"
                    style={{ backgroundColor: "#1C1414", borderColor: "#661818", color: "#FF9999" }}
                  >
                    👑 You are the administrator of this team.
                  </div>
                  <Link
                    href={`/profile/myTeams/${teamId}`}
                    className="w-full py-3 px-4 rounded-xl font-semibold text-center text-sm text-white flex items-center justify-center gap-2 transition-all"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    <FontAwesomeIcon icon={faComments} />
                    <span>Open Team Chat</span>
                  </Link>
                  <Link
                    href="/profile/joinRequests"
                    className="w-full py-2 px-4 rounded-xl text-xs text-center font-medium text-gray-400 hover:text-white"
                    style={{ backgroundColor: "#1F1F1F" }}
                  >
                    View Pending Join Requests
                  </Link>
                </div>
              )}

              {/* State 3: User is already an accepted member */}
              {user && !status.isLeader && status.isMember && (
                <div className="flex flex-col gap-3">
                  <div
                    className="p-3 rounded-lg border text-xs text-green-300 flex items-center gap-2"
                    style={{ backgroundColor: "#10261A", borderColor: "#1C4D32" }}
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="text-green-400 text-sm" />
                    <span>You are already a member of this squad!</span>
                  </div>
                  <Link
                    href={`/profile/myTeams/${teamId}`}
                    className="w-full py-3 px-4 rounded-xl font-semibold text-center text-sm text-white flex items-center justify-center gap-2 transition-all"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    <FontAwesomeIcon icon={faComments} />
                    <span>Enter Team Chat</span>
                  </Link>
                </div>
              )}

              {/* State 4: User has a pending join request */}
              {user && !status.isLeader && !status.isMember && (status.hasPendingRequest || requestSentSuccess) && (
                <div className="flex flex-col gap-3">
                  <div
                    className="p-4 rounded-xl border text-xs text-amber-300 flex flex-col gap-2"
                    style={{ backgroundColor: "#262112", borderColor: "#5E4D1B" }}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <FontAwesomeIcon icon={faClock} className="text-amber-400" />
                      <span>Request Sent & Pending</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-[11px]">
                      Your join application has been delivered to <strong>{leaderName}</strong>. Once they approve your request from their dashboard, you will be automatically added to the team workspace!
                    </p>
                  </div>

                  <Link
                    href="/teams"
                    className="w-full py-2.5 px-4 rounded-xl font-medium text-center text-xs text-gray-300 hover:text-white transition-all"
                    style={{ backgroundColor: "#1F1F1F" }}
                  >
                    Browse Other Teams
                  </Link>
                </div>
              )}

              {/* State 5: User is logged in and can apply to join */}
              {user && !status.isLeader && !status.isMember && !status.hasPendingRequest && !requestSentSuccess && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs text-gray-300">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span>Applying as <strong>{user.name}</strong></span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      Message / Target Role (Optional)
                    </label>
                    <textarea
                      value={applicationNote}
                      onChange={(e) => setApplicationNote(e.target.value)}
                      placeholder={`e.g. Hi ${leaderName}, I saw your opening for this hackathon and would love to contribute with my skills!`}
                      rows={3}
                      className="w-full p-2.5 rounded-lg text-xs text-white placeholder-gray-500 outline-none transition-all resize-none"
                      style={{
                        backgroundColor: "#1A1A1A",
                        border: "1px solid #333333",
                      }}
                    />
                  </div>

                  <button
                    onClick={handleSendJoinRequest}
                    disabled={submitting}
                    className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all shadow-lg hover:brightness-110 disabled:opacity-50"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Sending Request...</span>
                      </span>
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faPaperPlane} />
                        <span>Request to Join Team</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-gray-500 text-center leading-normal">
                    The team leader will receive an instant notification in their Join Requests inbox.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
