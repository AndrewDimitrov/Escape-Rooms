import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function GET(request, { params }) {
  try {
    await connectMongo();
    const { token } = await params;

    // Find the project
    const project = await Project.findOne({ embedToken: token });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({
      verified: project.setupVerified,
      message: project.setupVerified
        ? "Project is verified"
        : "Project is not yet verified",
    });
  } catch (error) {
    console.error("Error checking project verification:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
