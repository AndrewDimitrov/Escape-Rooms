import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();
    const { websiteUrl } = await request.json();

    // Validate required fields
    if (!websiteUrl) {
      return NextResponse.json(
        { error: "Website URL is required" },
        { status: 400 }
      );
    }

    // Check if project exists for this website URL and user
    let project = await Project.findOne({
      user: session.user.id,
      websiteUrl: websiteUrl,
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found for this website" },
        { status: 404 }
      );
    }

    // Return the token and project settings
    return NextResponse.json({
      token: project.embedToken,
      settings: {
        timeSpentEnabled: project.settings.timeSpentEnabled,
        timeSpentSeconds: project.settings.timeSpentSeconds,
        exitIntentEnabled: project.settings.exitIntentEnabled,
      },
    });
  } catch (error) {
    console.error("Error in embed route:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
