import { dbConn } from "@/lib/mongo";
import Team from "@/model/team-model";
import User from "@/model/user-model";
import { NextResponse } from "next/server";

export const GET = async (request) => {
  await dbConn();
  const url = request.url;
  const params = new URLSearchParams(new URL(url).search);
  const id = params.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing team id parameter" }, { status: 400 });
  }

  try {
    const team = await Team.findById(id).populate("admin", "name email githubID bio country").lean();
    if (team) {
      return NextResponse.json(team, { status: 200 });
    } else {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }
  } catch (error) {
    return NextResponse.json({ error: error.message || "Failed to fetch team details" }, { status: 500 });
  }
};
