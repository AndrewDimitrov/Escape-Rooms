import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.redirect(new URL("/signup", request.url));
    }

    const { token } = await params;
    if (!token) {
      return Response.json({ message: "Invalid invite link" }, { status: 400 });
    }

    await connectMongo();

    // Find the project with the matching invite token
    const project = await Project.findOne({
      "members.inviteToken": token,
    });

    if (!project) {
      return Response.json(
        { message: "Invalid or expired invite link" },
        { status: 404 }
      );
    }

    // Find the pending member with this token
    const pendingMember = project.members.find((m) => m.inviteToken === token);
    if (!pendingMember) {
      return Response.json(
        { message: "Invalid or expired invite link" },
        { status: 404 }
      );
    }

    // Check if the invite is for the current user's email
    if (pendingMember.email !== session.user.email) {
      return Response.json(
        { message: "This invite is for a different email address" },
        { status: 400 }
      );
    }

    // Update the member status
    pendingMember.status = "accepted";
    pendingMember.user = session.user.id;
    pendingMember.joinedAt = new Date();
    pendingMember.inviteToken = undefined; // Remove the token after use

    await project.save();

    // Redirect to the dashboard
    return Response.redirect(new URL("/dashboard", request.url));
  } catch (error) {
    console.error("Error verifying invite:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
