import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await request.json();
    if (!projectId) {
      return Response.json({ message: "Missing project ID" }, { status: 400 });
    }

    await connectMongo();

    // Find the project
    const project = await Project.findById(projectId);
    if (!project) {
      return Response.json({ message: "Project not found" }, { status: 404 });
    }

    // Check if user is a member
    const memberIndex = project.members.findIndex(
      (m) => m.user.toString() === session.user.id
    );
    if (memberIndex === -1) {
      return Response.json(
        { message: "Not a member of this project" },
        { status: 400 }
      );
    }

    // Check if user is not the owner
    if (project.members[memberIndex].role === "owner") {
      return Response.json(
        { message: "Project owner cannot leave. Transfer ownership first." },
        { status: 400 }
      );
    }

    // Remove the member
    project.members.splice(memberIndex, 1);
    await project.save();

    return Response.json({ message: "Successfully left the project" });
  } catch (error) {
    console.error("Error leaving project:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
