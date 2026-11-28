import { NextResponse } from "next/server";
import { dbConn } from "@/lib/mongo";
import Team from "@/model/team-model";
import User from "@/model/user-model";
import Request from "@/model/request-model";

export const GET = async (request) => {
  await dbConn();
  const url = new URL(request.url);
  const teamId = url.searchParams.get("teamId");
  const userId = url.searchParams.get("userId");

  if (!teamId) {
    return NextResponse.json({ error: "Missing teamId parameter" }, { status: 400 });
  }

  try {
    const team = await Team.findById(teamId).populate("admin", "name email").lean();
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    let isLeader = false;
    let isMember = false;
    let hasPendingRequest = false;

    if (userId) {
      const adminId = team.admin?._id ? team.admin._id.toString() : team.admin?.toString();
      isLeader = adminId === userId.toString();
      isMember = (team.members || []).some(
        (m) => (m.id?._id ? m.id._id.toString() : m.id?.toString()) === userId.toString()
      );

      const existingReq = await Request.findOne({
        "sender.id": userId,
        "team.id": teamId,
      }).lean();

      hasPendingRequest = !!existingReq;
    }

    return NextResponse.json({
      isLeader,
      isMember,
      hasPendingRequest,
      team: {
        _id: team._id,
        name: team.name,
        hackathonName: team.hackathonName,
        description: team.description,
        email: team.email,
        skills: team.skills || [],
        members: team.members || [],
        admin: team.admin,
        links: team.links || [],
      },
    });
  } catch (err) {
    console.error("Error in GET /api/joinRequest:", err);
    return NextResponse.json({ error: err.message || "Failed to fetch status" }, { status: 500 });
  }
};

export const POST = async (request) => {
  await dbConn();
  try {
    const { teamId, userId, userName, message } = await request.json();

    if (!teamId || !userId) {
      return NextResponse.json({ error: "Missing teamId or userId" }, { status: 400 });
    }

    const team = await Team.findById(teamId).populate("admin", "name email");
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User account not found" }, { status: 404 });
    }

    const adminId = team.admin?._id ? team.admin._id.toString() : team.admin?.toString();
    if (adminId === userId.toString()) {
      return NextResponse.json({ error: "You are the leader of this team" }, { status: 400 });
    }

    const isMember = (team.members || []).some(
      (m) => (m.id?._id ? m.id._id.toString() : m.id?.toString()) === userId.toString()
    );
    if (isMember) {
      return NextResponse.json({ error: "You are already a member of this team" }, { status: 400 });
    }

    const existingReq = await Request.findOne({
      "sender.id": user._id,
      "team.id": team._id,
    });
    if (existingReq) {
      return NextResponse.json(
        { message: "Join request already sent! Waiting for leader response.", alreadySent: true },
        { status: 200 }
      );
    }

    const leaderName = team.admin?.name || "Team Leader";
    const senderName = userName || user.name || "Candidate";

    const newReq = await Request.create({
      message: message || `${senderName} sent a request to join your team ${team.name}`,
      team: {
        name: team.name,
        id: team._id,
      },
      reciever: {
        name: leaderName,
        id: team.admin?._id || team.admin,
      },
      sender: {
        name: senderName,
        id: user._id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Join request sent to the team leader! You will be added once approved.",
        requestId: newReq._id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating join request:", err);
    return NextResponse.json({ error: err.message || "Failed to send join request" }, { status: 500 });
  }
};
