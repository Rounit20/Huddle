"use client";

import React, { useEffect, useState } from "react";
import NotFoundUser from "@/components/not-found-user";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LoadingComponent from "../loading";
import CustomAvatar from "@/components/CustomAvatar";
import {
  faEnvelope,
  faPenToSquare,
  faPeopleGroup,
  faRightFromBracket,
  faMapMarkerAlt,
  faTrophy,
  faQrcode,
  faComments,
  faPlus,
  faClock,
  faCheckCircle,
  faPaperPlane,
  faUserCheck,
  faArrowRight,
  faBell,
  faCode,
  faExternalLinkAlt,
  faUsers,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import EditProfile from "@/components/EditProfile";
import { useCreds } from "@/hooks/useCreds";
import { signOut } from "next-auth/react";
import Footer from "@/components/Footer";
import InviteQRModal from "./myTeams/components/InviteQRModal";

export default function Profile() {
  const { user, isLoading } = useCreds();
  const router = useRouter();

  const [activity, setActivity] = useState({
    projectsBuilt: [],
    projectsJoined: [],
    invitationsSent: [],
    incomingRequests: [],
    stats: { totalBuilt: 0, totalJoined: 0, totalSent: 0, pendingIncoming: 0 },
  });
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [activeTab, setActiveTab] = useState("built"); // 'built' | 'invitations' | 'joined' | 'incoming'
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [qrModalTeam, setQrModalTeam] = useState(null);

  // Fetch projects built and invitations sent
  const fetchActivity = async () => {
    if (!user?.id) return;
    setLoadingActivity(true);
    try {
      const res = await fetch(`/api/profile/activity?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setActivity(data);
      }
    } catch (e) {
      console.error("Error loading profile activity:", e);
    } finally {
      setLoadingActivity(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchActivity();
    }
  }, [user]);

  const handleLogOut = async () => {
    signOut();
    setTimeout(() => {
      router.refresh();
    }, 1800);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0A0A0A" }}>
        <LoadingComponent />
      </div>
    );
  }

  if (user === null) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#0A0A0A" }}>
        <NotFoundUser />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen text-white" style={{ backgroundColor: "#0A0A0A" }}>
        {/* Modal for QR Code and direct invite sharing */}
        {qrModalTeam && (
          <InviteQRModal
            open="invite-qr"
            setOpen={() => setQrModalTeam(null)}
            teamId={qrModalTeam._id}
            teamName={qrModalTeam.name}
            hackathonName={qrModalTeam.hackathonName}
          />
        )}

        <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 flex flex-col gap-8">
          {/* Top Profile Header Card */}
          <div
            className="rounded-2xl p-6 md:p-8 flex flex-col gap-6 border shadow-2xl relative overflow-hidden"
            style={{
              backgroundColor: "#111111",
              borderColor: "#2A2A2A",
              borderLeft: "4px solid #E8001D",
            }}
          >
            {/* Subtle Accent Glow */}
            <div
              className="absolute -top-24 -right-24 w-60 h-60 rounded-full opacity-15 blur-3xl pointer-events-none"
              style={{ backgroundColor: "#E8001D" }}
            />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div
                  className="p-1 rounded-2xl shrink-0"
                  style={{ background: "linear-gradient(135deg, #E8001D, #FF4444)" }}
                >
                  <CustomAvatar name={user.name} />
                </div>

                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h1
                      className="text-2xl md:text-3xl font-extrabold tracking-tight text-white"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {user.name}
                    </h1>
                    {user.country && (
                      <span
                        className="text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1 font-medium"
                        style={{
                          backgroundColor: "rgba(232,0,29,0.15)",
                          color: "#FF5555",
                          border: "1px solid rgba(232,0,29,0.3)",
                        }}
                      >
                        <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[10px]" />
                        {user.country}
                      </span>
                    )}
                  </div>

                  <p className="text-gray-400 text-sm max-w-xl leading-relaxed">
                    {user.bio || "Full stack developer & hackathon enthusiast collaborating on Huddle."}
                  </p>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-300">
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg border bg-neutral-900 border-neutral-800">
                      <FontAwesomeIcon icon={faEnvelope} className="text-red-500 text-[11px]" />
                      {user.email}
                    </span>
                    {user.githubID && (
                      <a
                        href={`https://github.com/${user.githubID}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg border bg-neutral-900 border-neutral-800 hover:text-white transition-colors"
                      >
                        <FontAwesomeIcon icon={faGithub} className="text-gray-400" />
                        github.com/{user.githubID}
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setShowEditProfile(!showEditProfile)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2 transition-all border border-neutral-700 bg-neutral-800 hover:bg-neutral-700"
                >
                  <FontAwesomeIcon icon={faPenToSquare} />
                  <span>{showEditProfile ? "Close Edit" : "Edit Profile"}</span>
                </button>

                <Link
                  href={`/reset_password?id=${user.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-gray-300 border border-neutral-800 bg-neutral-900 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  Change Password
                </Link>

                <button
                  onClick={handleLogOut}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-red-400 border border-red-900/40 bg-red-950/30 hover:bg-red-900/50 transition-colors flex items-center gap-1.5"
                >
                  <FontAwesomeIcon icon={faRightFromBracket} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>

            {/* Technical Skills Badges */}
            {user.skills && user.skills.length > 0 && (
              <div className="pt-4 border-t border-neutral-800 flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mr-2">
                  Skills:
                </span>
                {user.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-md font-medium text-gray-300 border bg-neutral-900/90 border-neutral-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Collapsible Edit Profile Drawer */}
          {showEditProfile && (
            <div
              className="rounded-2xl p-6 border shadow-xl"
              style={{ backgroundColor: "#111111", borderColor: "#2A2A2A" }}
            >
              <h2
                className="text-white text-lg font-bold mb-4 flex items-center gap-2"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                <FontAwesomeIcon icon={faPenToSquare} className="text-red-500 text-sm" />
                Update Profile Details
              </h2>
              <EditProfile
                UserId={user.id}
                UserName={user.name}
                UserEmail={user.email}
                UserCountry={user.country}
                UserBio={user.bio}
                UserGithubID={user.githubID}
                UserSkills={user.skills}
              />
            </div>
          )}

          {/* Activity KPI Cards Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <button
              onClick={() => setActiveTab("built")}
              className={`p-4 rounded-xl border text-left transition-all ${
                activeTab === "built"
                  ? "border-red-500 bg-red-950/20 shadow-lg"
                  : "border-neutral-800 bg-neutral-900/60 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Projects Built
                </span>
                <FontAwesomeIcon icon={faTrophy} className="text-red-500 text-xs" />
              </div>
              <p className="text-2xl font-extrabold text-white">
                {activity.stats.totalBuilt}
              </p>
            </button>

            <button
              onClick={() => setActiveTab("invitations")}
              className={`p-4 rounded-xl border text-left transition-all ${
                activeTab === "invitations"
                  ? "border-red-500 bg-red-950/20 shadow-lg"
                  : "border-neutral-800 bg-neutral-900/60 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Invites Sent
                </span>
                <FontAwesomeIcon icon={faPaperPlane} className="text-amber-500 text-xs" />
              </div>
              <p className="text-2xl font-extrabold text-white">
                {activity.stats.totalSent}
              </p>
            </button>

            <button
              onClick={() => setActiveTab("joined")}
              className={`p-4 rounded-xl border text-left transition-all ${
                activeTab === "joined"
                  ? "border-red-500 bg-red-950/20 shadow-lg"
                  : "border-neutral-800 bg-neutral-900/60 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Teams Joined
                </span>
                <FontAwesomeIcon icon={faUsers} className="text-blue-500 text-xs" />
              </div>
              <p className="text-2xl font-extrabold text-white">
                {activity.stats.totalJoined}
              </p>
            </button>

            <button
              onClick={() => setActiveTab("incoming")}
              className={`p-4 rounded-xl border text-left transition-all relative ${
                activeTab === "incoming"
                  ? "border-red-500 bg-red-950/20 shadow-lg"
                  : "border-neutral-800 bg-neutral-900/60 hover:border-neutral-700"
              }`}
            >
              {activity.stats.pendingIncoming > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Requests In
                </span>
                <FontAwesomeIcon icon={faBell} className="text-purple-400 text-xs" />
              </div>
              <p className="text-2xl font-extrabold text-white">
                {activity.stats.pendingIncoming}
              </p>
            </button>
          </div>

          {/* Navigation Tabs Bar */}
          <div className="flex items-center border-b border-neutral-800 gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab("built")}
              className={`px-4 py-2.5 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === "built"
                  ? "bg-red-600 text-white shadow-md"
                  : "text-gray-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              <FontAwesomeIcon icon={faTrophy} />
              <span>Projects I Built</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeTab === "built" ? "bg-white/20 text-white" : "bg-neutral-800 text-gray-400"
                }`}
              >
                {activity.projectsBuilt.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("invitations")}
              className={`px-4 py-2.5 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === "invitations"
                  ? "bg-red-600 text-white shadow-md"
                  : "text-gray-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              <FontAwesomeIcon icon={faPaperPlane} />
              <span>Invitations & Requests Sent</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeTab === "invitations" ? "bg-white/20 text-white" : "bg-neutral-800 text-gray-400"
                }`}
              >
                {activity.invitationsSent.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("joined")}
              className={`px-4 py-2.5 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === "joined"
                  ? "bg-red-600 text-white shadow-md"
                  : "text-gray-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              <FontAwesomeIcon icon={faUsers} />
              <span>Teams I Joined</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeTab === "joined" ? "bg-white/20 text-white" : "bg-neutral-800 text-gray-400"
                }`}
              >
                {activity.projectsJoined.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("incoming")}
              className={`px-4 py-2.5 rounded-lg text-xs md:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                activeTab === "incoming"
                  ? "bg-red-600 text-white shadow-md"
                  : "text-gray-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              <FontAwesomeIcon icon={faBell} />
              <span>Incoming Requests</span>
              {activity.incomingRequests.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-red-500 text-white animate-pulse">
                  {activity.incomingRequests.length}
                </span>
              )}
            </button>
          </div>

          {/* TAB 1: Projects I Built */}
          {activeTab === "built" && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">Projects Led by You</h2>
                  <p className="text-xs text-gray-400">
                    Teams you created where you are the project administrator.
                  </p>
                </div>

                <Link
                  href="/createTeam"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2 shadow-lg hover:brightness-110 transition-all"
                  style={{ backgroundColor: "#E8001D" }}
                >
                  <FontAwesomeIcon icon={faPlus} />
                  <span>Build New Team with AI</span>
                </Link>
              </div>

              {loadingActivity ? (
                <div className="py-12 flex items-center justify-center text-gray-400 text-sm">
                  Loading your projects...
                </div>
              ) : activity.projectsBuilt.length === 0 ? (
                <div
                  className="p-8 rounded-2xl border text-center flex flex-col items-center gap-4"
                  style={{ backgroundColor: "#111111", borderColor: "#2A2A2A", borderStyle: "dashed" }}
                >
                  <FontAwesomeIcon icon={faTrophy} className="text-3xl text-gray-600" />
                  <div>
                    <h3 className="font-bold text-white mb-1">No Projects Built Yet</h3>
                    <p className="text-xs text-gray-400 max-w-md">
                      Ready to start a new hackathon project? Use our AI concierge to architect your sub-teams and find matched teammates!
                    </p>
                  </div>
                  <Link
                    href="/createTeam"
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition-all shadow-md"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    Start Building with AI
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activity.projectsBuilt.map((proj) => (
                    <div
                      key={proj._id}
                      className="p-6 rounded-2xl border flex flex-col justify-between gap-5 transition-all hover:border-neutral-700 shadow-xl"
                      style={{ backgroundColor: "#111111", borderColor: "#242424" }}
                    >
                      <div>
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-3">
                            <CustomAvatar name={proj.name} />
                            <div>
                              <h3 className="font-bold text-base text-white">{proj.name}</h3>
                              <span className="text-[11px] text-red-400 font-medium">
                                🏆 {proj.hackathonName || "Microland Hackathon"}
                              </span>
                            </div>
                          </div>

                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-red-950/60 text-red-400 border border-red-800/40">
                            👑 Leader
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-gray-300 leading-relaxed mb-4 line-clamp-2">
                          {proj.description || "A collaborative hackathon project built on Huddle."}
                        </p>

                        {/* Skills */}
                        {(proj.skills || []).length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {proj.skills.slice(0, 5).map((s, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-gray-300"
                              >
                                {s}
                              </span>
                            ))}
                            {proj.skills.length > 5 && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded text-gray-500">
                                +{proj.skills.length - 5} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* Squad Members */}
                        <div className="flex items-center gap-2 pt-3 border-t border-neutral-800/60 text-xs text-gray-400">
                          <FontAwesomeIcon icon={faUsers} className="text-gray-500" />
                          <span>
                            {(proj.members || []).length} Member{(proj.members || []).length === 1 ? "" : "s"}
                          </span>
                          <span className="text-neutral-700">•</span>
                          <span className="truncate max-w-[200px]">
                            {(proj.members || []).map((m) => m.name).join(", ")}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        <Link
                          href={`/profile/myTeams/${proj._id}`}
                          className="py-2 px-2.5 rounded-lg text-xs font-semibold text-white text-center flex items-center justify-center gap-1.5 transition-colors"
                          style={{ backgroundColor: "#E8001D" }}
                        >
                          <FontAwesomeIcon icon={faComments} />
                          <span>Chat</span>
                        </Link>

                        <button
                          onClick={() => setQrModalTeam(proj)}
                          className="py-2 px-2.5 rounded-lg text-xs font-medium text-gray-300 hover:text-white text-center flex items-center justify-center gap-1.5 border border-neutral-700 bg-neutral-800 transition-colors"
                        >
                          <FontAwesomeIcon icon={faQrcode} />
                          <span>QR & Link</span>
                        </button>

                        <Link
                          href={`/teamMates?teamId=${proj._id}&projectName=${encodeURIComponent(proj.name)}`}
                          className="py-2 px-2.5 rounded-lg text-xs font-medium text-gray-300 hover:text-white text-center flex items-center justify-center gap-1.5 border border-neutral-700 bg-neutral-800 transition-colors"
                        >
                          <FontAwesomeIcon icon={faUsers} />
                          <span>Find Mates</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Invitations & Requests Sent */}
          {activeTab === "invitations" && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Invitations & Applications Sent</h2>
                <p className="text-xs text-gray-400">
                  Track the status of candidate email invitations and join applications you've initiated.
                </p>
              </div>

              {loadingActivity ? (
                <div className="py-12 flex items-center justify-center text-gray-400 text-sm">
                  Loading sent invitations...
                </div>
              ) : activity.invitationsSent.length === 0 ? (
                <div
                  className="p-8 rounded-2xl border text-center flex flex-col items-center gap-4"
                  style={{ backgroundColor: "#111111", borderColor: "#2A2A2A", borderStyle: "dashed" }}
                >
                  <FontAwesomeIcon icon={faPaperPlane} className="text-3xl text-gray-600" />
                  <div>
                    <h3 className="font-bold text-white mb-1">No Invitations Sent Yet</h3>
                    <p className="text-xs text-gray-400 max-w-md">
                      When you send an email draft to a matched teammate or apply to join a squad, your invitation history will appear right here!
                    </p>
                  </div>
                  <Link
                    href="/teamMates"
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition-all shadow-md"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    Discover Matched Teammates
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {activity.invitationsSent.map((inv) => (
                    <div
                      key={inv._id}
                      className="p-4 md:p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                      style={{ backgroundColor: "#111111", borderColor: "#242424" }}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: "#1C1C1C", border: "1px solid #333333" }}
                        >
                          <FontAwesomeIcon
                            icon={inv.isAccepted ? faUserCheck : faPaperPlane}
                            className={inv.isAccepted ? "text-green-400" : "text-red-500"}
                          />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-bold text-sm text-white">
                              {inv.team?.name || "Team Project"}
                            </span>
                            <span className="text-gray-500 text-xs">→</span>
                            <span className="text-xs font-semibold text-gray-300">
                              Recipient: {inv.reciever?.name || "Candidate"}
                            </span>
                          </div>

                          <p className="text-xs text-gray-400 leading-relaxed max-w-2xl">
                            {inv.message}
                          </p>

                          <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-500">
                            <span className="flex items-center gap-1">
                              <FontAwesomeIcon icon={faClock} className="text-[10px]" />
                              {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : "Recent"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="sm:self-center shrink-0">
                        {inv.isAccepted ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-950/60 text-green-400 border border-green-800/40">
                            <FontAwesomeIcon icon={faCheck} className="text-[10px]" />
                            Joined Squad
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-950/50 text-amber-400 border border-amber-800/40">
                            <FontAwesomeIcon icon={faClock} className="text-[10px]" />
                            Delivered via Email & QR
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Teams I Joined */}
          {activeTab === "joined" && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Teams You Have Joined</h2>
                <p className="text-xs text-gray-400">
                  Projects where you are collaborating as an accepted team member.
                </p>
              </div>

              {loadingActivity ? (
                <div className="py-12 flex items-center justify-center text-gray-400 text-sm">
                  Loading teams...
                </div>
              ) : activity.projectsJoined.length === 0 ? (
                <div
                  className="p-8 rounded-2xl border text-center flex flex-col items-center gap-4"
                  style={{ backgroundColor: "#111111", borderColor: "#2A2A2A", borderStyle: "dashed" }}
                >
                  <FontAwesomeIcon icon={faUsers} className="text-3xl text-gray-600" />
                  <div>
                    <h3 className="font-bold text-white mb-1">No Joined Squads Yet</h3>
                    <p className="text-xs text-gray-400 max-w-md">
                      Scan a public QR code at the hackathon or browse existing teams to join an awesome squad!
                    </p>
                  </div>
                  <Link
                    href="/teams"
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition-all shadow-md"
                    style={{ backgroundColor: "#E8001D" }}
                  >
                    Browse All Teams
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activity.projectsJoined.map((proj) => (
                    <div
                      key={proj._id}
                      className="p-6 rounded-2xl border flex flex-col justify-between gap-4 shadow-xl"
                      style={{ backgroundColor: "#111111", borderColor: "#242424" }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-3">
                            <CustomAvatar name={proj.name} />
                            <div>
                              <h3 className="font-bold text-base text-white">{proj.name}</h3>
                              <span className="text-[11px] text-red-400 font-medium">
                                🏆 {proj.hackathonName || "Microland Hackathon"}
                              </span>
                            </div>
                          </div>

                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-950/60 text-blue-400 border border-blue-800/40">
                            Contributor
                          </span>
                        </div>

                        <p className="text-xs text-gray-300 leading-relaxed mb-3 line-clamp-2">
                          {proj.description || "A collaborative hackathon project built on Huddle."}
                        </p>

                        <div className="text-xs text-gray-400 flex items-center gap-1.5">
                          <span>Team Contact:</span>
                          <span className="text-white font-medium">{proj.email}</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <Link
                          href={`/profile/myTeams/${proj._id}`}
                          className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white text-center flex items-center justify-center gap-2 transition-all hover:brightness-110 shadow-lg"
                          style={{ backgroundColor: "#E8001D" }}
                        >
                          <FontAwesomeIcon icon={faComments} />
                          <span>Enter Team Chat</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Incoming Requests */}
          {activeTab === "incoming" && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">Incoming Candidate Applications</h2>
                  <p className="text-xs text-gray-400">
                    Candidates who scanned your QR code or applied to join your projects.
                  </p>
                </div>

                <Link
                  href="/profile/joinRequests"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2 shadow-lg hover:brightness-110 transition-all"
                  style={{ backgroundColor: "#E8001D" }}
                >
                  <span>Review in Join Requests</span>
                  <FontAwesomeIcon icon={faArrowRight} />
                </Link>
              </div>

              {loadingActivity ? (
                <div className="py-12 flex items-center justify-center text-gray-400 text-sm">
                  Loading incoming requests...
                </div>
              ) : activity.incomingRequests.length === 0 ? (
                <div
                  className="p-8 rounded-2xl border text-center flex flex-col items-center gap-4"
                  style={{ backgroundColor: "#111111", borderColor: "#2A2A2A", borderStyle: "dashed" }}
                >
                  <FontAwesomeIcon icon={faCheckCircle} className="text-3xl text-gray-600" />
                  <div>
                    <h3 className="font-bold text-white mb-1">All Caught Up!</h3>
                    <p className="text-xs text-gray-400 max-w-md">
                      There are no pending join requests awaiting your approval right now.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {activity.incomingRequests.map((req) => (
                    <div
                      key={req._id}
                      className="p-4 md:p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      style={{ backgroundColor: "#111111", borderColor: "#242424" }}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-red-950/40 text-red-400 border border-red-800/40"
                        >
                          <FontAwesomeIcon icon={faBell} />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-bold text-sm text-white">
                              {req.sender?.name || "Candidate"}
                            </span>
                            <span className="text-gray-500 text-xs">applied for</span>
                            <span className="text-xs font-semibold text-red-400">
                              {req.team?.name || "Your Team"}
                            </span>
                          </div>

                          <p className="text-xs text-gray-300 leading-relaxed">
                            {req.message}
                          </p>
                        </div>
                      </div>

                      <Link
                        href="/profile/joinRequests"
                        className="self-start sm:self-center shrink-0 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all shadow-md"
                        style={{ backgroundColor: "#E8001D" }}
                      >
                        Accept / Review
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
