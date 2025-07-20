import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    // Find all projects where the user is the owner
    const projects = await Project.find({
      members: {
        $elemMatch: {
          user: session.user.id,
          isOwner: true,
        },
      },
    });

    let totalCleaned = 0;

    // Clean up expired tokens for each project
    for (const project of projects) {
      const now = new Date();
      const hasExpiredTokens = project.inviteTokens?.some(
        (token) => token.expiresAt < now && !token.usedBy
      );

      if (hasExpiredTokens) {
        project.inviteTokens = project.inviteTokens.filter(
          (token) => token.expiresAt >= now || token.usedBy
        );
        await project.save();
        totalCleaned++;
      }
    }

    return Response.json({
      message: `Cleaned up expired tokens for ${totalCleaned} projects`,
    });
  } catch (error) {
    console.error("Error cleaning up tokens:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
