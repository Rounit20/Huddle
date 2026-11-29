import { NextResponse } from "next/server";
import { dbConn } from "@/lib/mongo";

import User from "@/model/user-model";

export const POST = async (request) => {
  const { name, email, githubID, bio, skills, country, password } =
    await request.json();

  const cleanedSkills = Array.isArray(skills)
    ? [...new Set(
        skills
          .map(skill => (typeof skill === "string" ? skill.trim().toLowerCase() : ""))
          .filter(skill => skill !== "")
      )]
    : [];

  const user = {
    name,
    email,
    githubID,
    bio,
    skills: cleanedSkills,
    country,
    password,
  };

  try {
    await dbConn();
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return new NextResponse("An account with this email already exists.", { status: 400 });
    }
    await User.create(user);
    return new NextResponse("Signed Up Successfully!", { status: 201 });
  } catch (error) {
    return new NextResponse(error.message, {
      status: 500,
    });
  }
};
