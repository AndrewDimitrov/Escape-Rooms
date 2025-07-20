import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import User from "@/models/User";
import { ObjectId } from "mongodb";

export async function POST(req, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const { token } = await params;
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    if (!token || !projectId) {
      return NextResponse.json(
        { error: "Invalid invite link" },
        { status: 400 }
      );
    }

    // Find the project and ensure it exists
    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Find the invite token
    const tokenIndex = project.inviteTokens.findIndex(
      (invite) =>
        invite.token === token &&
        !invite.isUsed &&
        invite.expiresAt > new Date()
    );

    if (tokenIndex === -1) {
      return NextResponse.json(
        { error: "Invalid or expired invite token" },
        { status: 400 }
      );
    }

    // Check if user is already a team member
    const isTeamMember = project.teamMembers.some(
      (memberId) => memberId.toString() === session.user.id
    );

    if (isTeamMember) {
      return NextResponse.json(
        { error: "You are already a member of this team" },
        { status: 400 }
      );
    }

    // Get the user and update their access
    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Initialize accessibleProjects array if it doesn't exist
    if (!user.accessibleProjects) {
      user.accessibleProjects = [];
    }

    // Update user's access and add project to their accessible projects
    user.hasAccess = true;
    const projectObjectId = new ObjectId(projectId);
    if (!user.accessibleProjects.some((id) => id.equals(projectObjectId))) {
      user.accessibleProjects.push(projectObjectId);
    }
    await user.save();

    // Add user to team members
    const userObjectId = new ObjectId(session.user.id);
    if (!project.teamMembers.some((id) => id.equals(userObjectId))) {
      project.teamMembers.push(userObjectId);
    }

    // Mark token as used
    project.inviteTokens[tokenIndex].isUsed = true;
    project.inviteTokens[tokenIndex].usedAt = new Date();
    project.inviteTokens[tokenIndex].usedBy = userObjectId;

    // Save the project with the new team member and updated token
    await project.save();

    // Fetch the updated project to confirm changes
    const updatedProject = await Project.findById(projectId)
      .populate({
        path: "teamMembers",
        model: User,
        select: "name email image",
      })
      .lean();

    return NextResponse.json({
      message: "Successfully verified invite",
      projectId: updatedProject._id.toString(),
      teamMembers: updatedProject.teamMembers.map((member) => ({
        _id: member._id.toString(),
        name: member.name,
        email: member.email,
        image: member.image,
      })),
      token: {
        isUsed: true,
        usedBy: session.user.id,
        usedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to verify invite" },
      { status: 500 }
    );
  }
}
