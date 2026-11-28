import { NextResponse } from "next/server";
import { dbConn } from "@/lib/mongo";
import Team from "@/model/team-model";
import User from "@/model/user-model";
import Request from "@/model/request-model";

export const GET = async (request) => {
  await dbConn();
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
  }

  try {
    // 1. Fetch projects created / led by this user
    const projectsBuilt = await Team.find({
      admin: userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    // 2. Fetch projects where the user is an accepted member (not admin)
    const projectsJoined = await Team.find({
      "members.id": userId,
      admin: { $ne: userId },
    })
      .sort({ createdAt: -1 })
      .lean();

    // 3. Fetch invitations and join requests sent by this user
    const invitationsSent = await Request.find({
      "sender.id": userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    // 4. Fetch incoming join requests received by this user (where they are the team lead)
    const incomingRequests = await Request.find({
      "reciever.id": userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    // Enrich sent invitations with member status if available
    const enrichedSent = invitationsSent.map((req) => {
      const targetTeam = [...projectsBuilt, ...projectsJoined].find(
        (t) => t._id.toString() === req.team?.id?.toString()
      );
      const isAccepted = targetTeam
        ? (targetTeam.members || []).some(
            (m) => (m.id?._id ? m.id._id.toString() : m.id?.toString()) === req.reciever?.id?.toString()
          )
        : false;

      return {
        ...req,
        isAccepted,
      };
    });

    return NextResponse.json({
      projectsBuilt: projectsBuilt || [],
      projectsJoined: projectsJoined || [],
      invitationsSent: enrichedSent || [],
      incomingRequests: incomingRequests || [],
      stats: {
        totalBuilt: projectsBuilt.length,
        totalJoined: projectsJoined.length,
        totalSent: invitationsSent.length,
        pendingIncoming: incomingRequests.length,
      },
    });
  } catch (error) {
    console.error("Error in /api/profile/activity:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch user activity" },
      { status: 500 }
    );
  }
};
