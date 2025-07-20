import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import User from "@/models/User";

export async function PATCH(req, { params }) {
  console.log("Starting team management request");
  try {
    const session = await auth();
    console.log("Auth session:", {
      userId: session?.user?.id,
      userEmail: session?.user?.email,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();
    const { projectId } = await params;
    const { token, action } = await req.json();

    console.log("Team management request:", {
      projectId,
      action,
      token: token ? "present" : "not present",
    });

    // Find the project
    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Verify user has permission to modify team
    const hasPermission =
      project.user.toString() === session.user.id ||
      project.teamMembers.some((id) => id.toString() === session.user.id);

    console.log("Permission check:", {
      hasPermission,
      isOwner: project.user.toString() === session.user.id,
      isTeamMember: project.teamMembers.some(
        (id) => id.toString() === session.user.id
      ),
    });

    if (!hasPermission) {
      return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    }

    // Handle different actions
    switch (action) {
      case "add": {
        // Verify the token if provided
        if (token) {
          const inviteToken = project.inviteTokens.find(
            (invite) =>
              invite.token === token &&
              !invite.isUsed &&
              invite.expiresAt > new Date()
          );

          if (!inviteToken) {
            return NextResponse.json(
              { error: "Invalid or expired invite token" },
              { status: 400 }
            );
          }
        }

        // Add user to team members if not already present
        if (!project.teamMembers.includes(session.user.id)) {
          project.teamMembers.push(session.user.id);
        }

        // Update the user's accessible projects
        const user = await User.findById(session.user.id);
        if (!user.accessibleProjects) {
          user.accessibleProjects = [];
        }
        if (!user.accessibleProjects.includes(projectId)) {
          user.accessibleProjects.push(projectId);
        }
        await user.save();

        break;
      }
      case "remove": {
        // Don't allow removing the owner
        if (project.user.toString() === session.user.id) {
          return NextResponse.json(
            { error: "Cannot remove project owner" },
            { status: 400 }
          );
        }

        // Remove user from team members
        project.teamMembers = project.teamMembers.filter(
          (id) => id.toString() !== session.user.id
        );

        // Remove project from user's accessible projects
        const user = await User.findById(session.user.id);
        if (user.accessibleProjects) {
          user.accessibleProjects = user.accessibleProjects.filter(
            (id) => id.toString() !== projectId
          );
          await user.save();
        }

        break;
      }
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Save project changes
    await project.save();

    console.log("Team management successful:", {
      action,
      projectId,
      teamMembersCount: project.teamMembers.length,
    });

    return NextResponse.json({
      message: `Successfully ${action === "add" ? "joined" : "left"} the team`,
      teamMembers: project.teamMembers.map((id) => id.toString()),
    });
  } catch (error) {
    console.error("Error in team management:", error);
    return NextResponse.json(
      { error: error.message || "Failed to manage team" },
      { status: 500 }
    );
  }
}
