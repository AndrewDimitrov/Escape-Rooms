import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    // Find the user's project
    const project = await Project.findOne({
      "members.user": session.user.id,
    }).populate({
      path: "members.user",
      model: User,
      select: "name email image",
    });

    if (!project) {
      return NextResponse.json({
        setupVerified: false,
        teamMembersCompleted: false,
        project: null,
      });
    }

    // Transform project data for response
    const transformedProject = {
      _id: project._id,
      websiteUrl: project.websiteUrl,
      settings: project.settings,
      embedToken: project.embedToken,
      setupVerified: project.setupVerified,
      teamMembersCompleted: project.teamMembersCompleted,
      members: project.members.map((member) => ({
        id: member._id,
        user: {
          id: member.user._id,
          name: member.user.name,
          email: member.user.email,
          image: member.user.image,
        },
        role: member.role,
        addedAt: member.addedAt,
      })),
      inviteTokens: project.inviteTokens
        .filter(
          (token) => !token.isUsed && new Date(token.expiresAt) > new Date()
        )
        .map((token) => ({
          token: token.token,
          expiresAt: token.expiresAt,
        })),
    };

    return NextResponse.json({
      setupVerified: project.setupVerified,
      teamMembersCompleted: project.teamMembersCompleted,
      project: transformedProject,
    });
  } catch (error) {
    console.error("Error fetching project status:", error);
    return NextResponse.json(
      { error: "Failed to fetch project status" },
      { status: 500 }
    );
  }
}
