import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const project = await Project.findOne({ user: session.user.id });

    if (!project) {
      return Response.json({
        setupVerified: false,
        teamMembersCompleted: false,
      });
    }

    return Response.json({
      setupVerified: project.setupVerified,
      teamMembersCompleted: project.teamMembersCompleted,
    });
  } catch (error) {
    console.error("Error fetching project status:", error);
    return Response.json(
      { error: "Failed to fetch project status" },
      { status: 500 }
    );
  }
}
