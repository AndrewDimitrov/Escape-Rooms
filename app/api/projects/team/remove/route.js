import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function DELETE(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { memberId, projectId } = await request.json();
    if (!memberId || !projectId) {
      return Response.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    await connectMongo();

    // Find the project
    const project = await Project.findById(projectId);
    if (!project) {
      return Response.json({ message: "Project not found" }, { status: 404 });
    }

    // Check if the current user is the owner
    if (!project.isOwner(session.user.id)) {
      return Response.json(
        { message: "Only project owners can remove members" },
        { status: 403 }
      );
    }

    // Find the member to remove
    const memberToRemove = project.members.find(
      (m) => m.user.toString() === memberId
    );
    if (!memberToRemove) {
      return Response.json({ message: "Member not found" }, { status: 404 });
    }

    // Don't allow removing the owner
    if (memberToRemove.role === "owner") {
      return Response.json(
        { message: "Cannot remove the project owner" },
        { status: 400 }
      );
    }

    // Remove the member
    project.members = project.members.filter(
      (m) => m.user.toString() !== memberId
    );
    await project.save();

    return Response.json({ message: "Member removed successfully" });
  } catch (error) {
    console.error("Error removing member:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
