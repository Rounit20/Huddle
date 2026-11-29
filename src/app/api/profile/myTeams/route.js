import { dbConn } from "@/lib/mongo";
import Team from "@/model/team-model";
import Unread from "@/model/unread-model";
import User from "@/model/user-model";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export const GET = async (request) => {
  await dbConn();
  const url = request.url;
  const params = new URLSearchParams(new URL(url).search);
  const id = params.get("id");

  if (!id) {
    return NextResponse.json([], { status: 200 });
  }

  const MOCK_MY_TEAMS = [
    {
      _id: "65f1a2b3c4d5e6f7a8b9c0d2",
      name: "CloudShield AI",
      hackathonName: "Microland Hackathon",
      description: "Automated cloud security audit & compliance agent using AI decisioning.",
      email: "demo@microland.com",
      members: [
        { name: "Alex Rivera", id: "65f1a2b3c4d5e6f7a8b9c0d1" },
        { name: "Sarah Chen", id: "65f1a2b3c4d5e6f7a8b9c011" }
      ],
      admin: "65f1a2b3c4d5e6f7a8b9c0d1",
      skills: ["Python", "FastAPI", "Docker", "AWS", "Kubernetes", "Next.js"],
      links: [{ name: "Github Link", link: "https://github.com/octocat/Spoon-Knife" }],
      messages: []
    }
  ];

  try {
    const isValidId = mongoose.Types.ObjectId.isValid(id);
    const objectId = isValidId ? new mongoose.Types.ObjectId(id) : null;

    const queryConditions = [
      { admin: id },
      { "members.id": id },
    ];
    if (objectId) {
      queryConditions.push({ admin: objectId });
      queryConditions.push({ "members.id": objectId });
    }

    if (isValidId) {
      const userDoc = await User.findById(id).lean().catch(() => null);
      if (userDoc?.teams?.length > 0) {
        queryConditions.push({ _id: { $in: userDoc.teams } });
      }
    }

    const teams = await Team.find({ $or: queryConditions }).sort({ createdAt: -1 });
    if (teams && teams.length > 0) {
      return NextResponse.json(teams, { status: 200 });
    }

    if (id === "65f1a2b3c4d5e6f7a8b9c0d1") {
      return NextResponse.json(MOCK_MY_TEAMS, { status: 200 });
    }
    return NextResponse.json([], { status: 200 });
  } catch (error) {
    console.error("Error in /api/profile/myTeams:", error);
    if (id === "65f1a2b3c4d5e6f7a8b9c0d1") {
      return NextResponse.json(MOCK_MY_TEAMS, { status: 200 });
    }
    return NextResponse.json([], { status: 200 });
  }
};

export const POST = async (request) => {
  const { id } = await request.json();
  await dbConn();

  try {
    const teamData = await Team.findById(id).populate("members.id");
    if (!teamData) {
      throw new Error("Something went wrong!");
    }
    return NextResponse.json(teamData, { status: 200 });
  } catch (error) {
    console.log(error);
    console.log(error.message);
    return new NextResponse(error.message, {
      status: 500,
    });
  }
};

//leave group functionality
export const PATCH = async (request) => {
  const { myId, teamId, adminId } = await request.json();
  await dbConn();

  try {
    // --------------------------------------------------
    //  Remove team from user
    // --------------------------------------------------
    const userUpdate = await User.findByIdAndUpdate(myId, {
      $pull: { teams: teamId },
    });

    if (!userUpdate) {
      throw new Error("Can't update user!");
    }

    // --------------------------------------------------
    // Find team
    // --------------------------------------------------
    const team = await Team.findById(teamId);

    if (!team) {
      throw new Error("Team not found!");
    }

    // --------------------------------------------------
    //  If ADMIN is leaving
    // --------------------------------------------------
    if (myId === adminId) {
      const remainingMembers = team.members.filter(
        (m) => m.id.toString() !== myId
      );

      if (remainingMembers.length > 0) {
        const newAdmin = remainingMembers[0].id;

        //  Update team (remove user + set new admin)
        team.members = remainingMembers;
        team.admin = newAdmin;

        await team.save();
      } else {
        //  No members → delete team
        await Team.findByIdAndDelete(teamId);

        //  IMPORTANT: remove team from all users
        await User.updateMany(
          { teams: teamId },
          { $pull: { teams: teamId } }
        );
      }
    }

    // --------------------------------------------------
    //  If NORMAL MEMBER leaving
    // --------------------------------------------------
    else {
      await Team.findByIdAndUpdate(teamId, {
        $pull: {
          members: { id: myId },
        },
      });
    }

    //  Unreads created by user
    // ----------------------------------------------
   
    // Delete unread notifications
    await Unread.deleteMany({
      reciever: myId,
      team:teamId
    });

    return new NextResponse("Left Team successfully!", {
      status: 200,
    });

  } catch (error) {
    console.log(error);
    return new NextResponse(error.message, {
      status: 500,
    });
  }
};
