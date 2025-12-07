import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();
    const { projectId } = await params;

    const project = await Project.findById(projectId);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check if user has access to this project
    const isMember = project.members.some(
      (member) => member.user.toString() === session.user.id
    );

    if (!isMember) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    return NextResponse.json({
      timezone: project.settings.timezone || "UTC",
    });
  } catch (error) {
    console.error("Error fetching timezone:", error);
    return NextResponse.json(
      { error: "Failed to fetch timezone" },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();
    const { projectId } = await params;
    const { timezone } = await request.json();

    if (!timezone) {
      return NextResponse.json(
        { error: "Timezone is required" },
        { status: 400 }
      );
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check if user has access to this project
    const isMember = project.members.some(
      (member) => member.user.toString() === session.user.id
    );

    if (!isMember) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Update timezone
    project.settings.timezone = timezone;
    await project.save();

    return NextResponse.json({
      success: true,
      timezone: project.settings.timezone,
    });
  } catch (error) {
    console.error("Error updating timezone:", error);
    return NextResponse.json(
      { error: "Failed to update timezone" },
      { status: 500 }
    );
  }
}
