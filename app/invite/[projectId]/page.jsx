import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import User from "@/models/User";

export default async function InvitePage({ params, searchParams }) {
  const session = await auth();
  const { projectId } = await params;
  const { token } = await searchParams;

  // Validate parameters individually for better error messages
  if (!projectId) {
    redirect("/team?error=INVALID_PROJECT");
  }

  if (!token) {
    redirect("/team?error=INVALID_TOKEN");
  }

  // If not logged in, redirect to signin with callback URL
  if (!session?.user) {
    // Store the full invite URL as the callback
    const inviteUrl = `/invite/${projectId}?token=${token}`;
    const callbackUrl = encodeURIComponent(inviteUrl);

    // Redirect to sign in with the callback URL
    redirect(`/api/auth/signin?callbackUrl=${callbackUrl}`);
  }

  try {
    await connectMongo();

    // Find and validate the project and token
    const project = await Project.findById(projectId);
    if (!project) {
      redirect(
        "/team?error=PROJECT_NOT_FOUND"
      );
    }

    // Find and validate the token
    const inviteToken = project.inviteTokens.find(
      (invite) =>
        invite.token === token &&
        !invite.isUsed &&
        invite.expiresAt > new Date()
    );

    if (!inviteToken) {
      redirect(
        "/team?error=INVALID_TOKEN"
      );
    }

    // Check if user is already a member
    const userId = session.user.id;
    const isMember = project.members.some(
      (member) => member.user.toString() === userId
    );

    if (isMember) {
      redirect(
        `/team?error=ALREADY_MEMBER`
      );
    }

    // Add user as a member
    project.members.push({
      user: userId,
      role: "member",
      addedAt: new Date(),
    });

    // Mark token as used
    inviteToken.isUsed = true;
    inviteToken.usedAt = new Date();
    inviteToken.usedBy = session.user.id;

    // Save project changes
    await project.save();

    // Update user's access
    const user = await User.findById(userId);
    if (user) {
      user.hasAccess = true;
      if (!user.accessibleProjects) {
        user.accessibleProjects = [];
      }
      if (!user.accessibleProjects.includes(projectId)) {
        user.accessibleProjects.push(projectId);
      }
      await user.save();
    }

    // Redirect to team with success message
    redirect(
      `/team`
    );
  } catch (error) {
    redirect(
      `/team?error=SERVER_ERROR`
    );
  }
}
