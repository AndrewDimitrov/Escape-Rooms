import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const project = await Project.findOneAndUpdate(
      { user: session.user.id },
      { teamMembersCompleted: true },
      { new: true }
    );

    if (!project) {
      return Response.json({ error: "Project not found" }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error updating team members status:", error);
    return Response.json(
      { error: "Failed to update team members status" },
      { status: 500 }
    );
  }
}
