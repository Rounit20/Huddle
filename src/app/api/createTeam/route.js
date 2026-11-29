import { NextResponse } from "next/server";
import { dbConn } from "@/lib/mongo";

import Team from "@/model/team-model";
import User from "@/model/user-model";
import Request from "@/model/request-model";
import Unread from "@/model/unread-model";

export const POST = async (request) => {
  const {
    name,
    email,
    description,
    members,
    hackathonName,
    admin,
    skills,
    links,
  } = await request.json();

  //db connection
  await dbConn();

  const cleanedSkills = Array.isArray(skills)
    ? [...new Set(
        skills
          .map(skill => (typeof skill === "string" ? skill.trim().toLowerCase() : ""))
          .filter(skill => skill !== "")
      )]
    : [];

  // Ensure members contains admin
  let sanitizedMembers = Array.isArray(members) ? [...members] : [];
  if (admin && sanitizedMembers.length > 0) {
    const hasAdmin = sanitizedMembers.some(
      (m) => (m?.id?._id ? m.id._id.toString() : m?.id?.toString()) === admin.toString()
    );
    if (!hasAdmin) {
      sanitizedMembers.unshift({ name: sanitizedMembers[0]?.name || "Team Lead", id: admin });
    }
  }

  //create a team
  const tm = {
    name: name?.trim(),
    email: email?.trim(),
    hackathonName: hackathonName?.trim(),
    description: description?.trim(),
    members: sanitizedMembers,
    admin,
    skills: cleanedSkills,
    links: Array.isArray(links) ? links : [],
  };

  try {
    const teamCreated = await Team.create(tm);
    if (!teamCreated) {
      return new NextResponse("Failed to create team!", {
        status: 500,
      });
    }

    if (admin) {
      try {
        await User.findByIdAndUpdate(admin, {
          $addToSet: { teams: teamCreated._id },
        });
      } catch (linkErr) {
        console.warn("Could not link team to user doc (non-fatal):", linkErr.message);
      }
    }

    return NextResponse.json(
      {
        message: "Team created successfully!",
        teamId: teamCreated._id.toString(),
        team: teamCreated,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating team:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create team" },
      { status: 500 }
    );
  }
};

export const GET = async (request) => {
  const MOCK_TEAMS = [
    {
      _id: "65f1a2b3c4d5e6f7a8b9c021",
      name: "CloudShield AI",
      hackathonName: "Microland Hackathon",
      description: "Automated cloud security audit & compliance agent using AI decisioning.",
      email: "security@cloudshield.dev",
      members: [{ name: "Alex Rivera", id: "65f1a2b3c4d5e6f7a8b9c0d1" }, { name: "Sarah Chen", id: "65f1a2b3c4d5e6f7a8b9c011" }],
      admin: "65f1a2b3c4d5e6f7a8b9c0d1",
      skills: ["Python", "FastAPI", "Docker", "AWS", "Kubernetes", "Next.js"],
      links: [{ name: "Github Link", link: "https://github.com/octocat/Spoon-Knife" }],
    },
    {
      _id: "65f1a2b3c4d5e6f7a8b9c022",
      name: "PulseHealth IoT",
      hackathonName: "Microland Hackathon",
      description: "Real-time edge IoT vitals telemetry and elderly medication adherence tracker.",
      email: "contact@pulsehealth.io",
      members: [{ name: "Kenji Sato", id: "65f1a2b3c4d5e6f7a8b9c016" }],
      admin: "65f1a2b3c4d5e6f7a8b9c016",
      skills: ["React Native", "MQTT", "Node.js", "TypeScript", "Tailwind CSS"],
      links: [{ name: "Github Link", link: "https://github.com/octocat" }],
    },
    {
      _id: "65f1a2b3c4d5e6f7a8b9c023",
      name: "FinPulse Analytics",
      hackathonName: "Microland Hackathon",
      description: "Algorithmic sentiment aggregator for decentralized finance protocols.",
      email: "hello@finpulse.org",
      members: [{ name: "Aanya Patel", id: "65f1a2b3c4d5e6f7a8b9c013" }, { name: "Devon Marcus", id: "65f1a2b3c4d5e6f7a8b9c012" }],
      admin: "65f1a2b3c4d5e6f7a8b9c013",
      skills: ["Python", "PyTorch", "FastAPI", "React", "PostgreSQL"],
      links: [{ name: "Github Link", link: "https://github.com/octocat" }],
    }
  ];

  try {
    await dbConn();
    const url = request.url;
    const params = new URLSearchParams(new URL(url).search);
    const id = params.get("id");
    const teams = await Team.find({ "members.id": { $ne: id } });
    if (teams && teams.length > 0) {
      return NextResponse.json({ teams }, { status: 200 });
    }
    return NextResponse.json({ teams: MOCK_TEAMS }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ teams: MOCK_TEAMS }, { status: 200 });
  }
};

//update team
export const PATCH = async (request) => {
  const { teamId, name, hackathonName, email, description } =
    await request.json();
  await dbConn();
  try {
    const resp = await Team.findByIdAndUpdate(teamId, {
      name: name,
      hackathonName: hackathonName,
      email: email,
      description: description,
    });
    if (resp) {
      return new NextResponse("Team updated successfully!", {
        status: 200,
      });
    } else {
      throw new Error("Something went wrong!");
    }
  } catch (error) {
    console.log(error);
    return new NextResponse(error.message, {
      status: 500,
    });
  }
};

//delete team
export const DELETE = async (request) => {
  const { teamId } = await request.json();
  await dbConn();

  try {
    const findTeam = await Team.findById(teamId);

    if (!findTeam) {
      throw new Error("Team not found!");
    }

    // extract member ids
    const memberIds = findTeam.members.map((m) => m.id);

    const updateUsers = await User.updateMany(
      { _id: { $in: memberIds } },
      { $pull: { teams: teamId } }
    );

    if (!updateUsers) {
      throw new Error("Can't update profile!");
    }

    // Delete requests
    await Request.deleteMany({
      "team.id": teamId,
    });

    // Delete unread notifications
    await Unread.deleteMany({
      team: teamId,
    });


    const deleteTeam = await Team.findByIdAndDelete(teamId);

    if (!deleteTeam) {
      throw new Error("Team not deleted!");
    }

    return new NextResponse("Team deleted successfully!", { status: 200 });

  } catch (error) {
    return new NextResponse(error.message, { status: 500 });
  }
};
