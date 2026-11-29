import { NextResponse } from "next/server";
import { dbConn } from "@/lib/mongo";
import Team from "@/model/team-model";
import User from "@/model/user-model";
import Request from "@/model/request-model";
import mongoose from "mongoose";

export const GET = async (request) => {
  await dbConn();
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
  }

  try {
    const isValidId = mongoose.Types.ObjectId.isValid(userId);
    const userObjectId = isValidId ? new mongoose.Types.ObjectId(userId) : null;

    // 1. Fetch projects created / led by this user
    const adminConditions = [{ admin: userId }];
    if (userObjectId) {
      adminConditions.push({ admin: userObjectId });
    }

    if (isValidId) {
      const userDoc = await User.findById(userId).lean().catch(() => null);
      if (userDoc?.teams?.length > 0) {
        adminConditions.push({ _id: { $in: userDoc.teams } });
      }
    }

    let projectsBuilt = await Team.find({
      $or: adminConditions,
    })
      .sort({ createdAt: -1 })
      .lean();

    // Fallback for demo user if no database records exist
    if ((!projectsBuilt || projectsBuilt.length === 0) && userId === "65f1a2b3c4d5e6f7a8b9c0d1") {
      projectsBuilt = [
        {
          _id: "65f1a2b3c4d5e6f7a8b9c0d2",
          name: "CloudShield AI",
          hackathonName: "Microland Hackathon",
          description: "Automated cloud security audit & compliance agent using AI decisioning.",
          email: "demo@microland.com",
          admin: "65f1a2b3c4d5e6f7a8b9c0d1",
          skills: ["Python", "FastAPI", "Docker", "AWS", "Kubernetes", "Next.js"],
          members: [
            { name: "Alex Rivera", id: "65f1a2b3c4d5e6f7a8b9c0d1" },
            { name: "Sarah Chen", id: "65f1a2b3c4d5e6f7a8b9c011" },
          ],
          links: [{ name: "Github Link", link: "https://github.com/octocat/Spoon-Knife" }],
        },
      ];
    }

    const builtIds = new Set((projectsBuilt || []).map((t) => t._id.toString()));

    // 2. Fetch projects where the user is an accepted member (not already counted in built)
    const memberConditions = [{ "members.id": userId }];
    if (userObjectId) {
      memberConditions.push({ "members.id": userObjectId });
    }

    const candidateJoined = await Team.find({
      $or: memberConditions,
    })
      .sort({ createdAt: -1 })
      .lean();

    const projectsJoined = (candidateJoined || []).filter((t) => !builtIds.has(t._id.toString()));

    // 3. Fetch invitations and join requests sent by this user
    const reqSenderConditions = [{ "sender.id": userId }];
    if (userObjectId) {
      reqSenderConditions.push({ "sender.id": userObjectId });
    }
    const invitationsSent = await Request.find({
      $or: reqSenderConditions,
    })
      .sort({ createdAt: -1 })
      .lean();

    // 4. Fetch incoming join requests received by this user (where they are the team lead)
    const reqReceiverConditions = [{ "reciever.id": userId }];
    if (userObjectId) {
      reqReceiverConditions.push({ "reciever.id": userObjectId });
    }
    const incomingRequests = await Request.find({
      $or: reqReceiverConditions,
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
