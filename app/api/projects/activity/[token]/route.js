import { NextResponse } from "next/server";
import { headers } from "next/headers";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";

// Helper function to get CORS headers
const getCorsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin || "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
});

// Helper function to find and validate project
const findProject = async (token) => {
  const project = await Project.findOne({ embedToken: token });
  if (!project) {
    throw new Error("Project not found");
  }
  return project;
};

export async function GET(request, { params }) {
  try {
    await connectMongo();
    const { token } = await params;

    const project = await findProject(token);

    return NextResponse.json({
      verified: project.setupVerified,
      message: project.setupVerified
        ? "Project is verified"
        : "Project is not yet verified",
    });
  } catch (error) {
    console.error("Error checking project verification:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: error.message === "Project not found" ? 404 : 500 }
    );
  }
}

export async function POST(request, { params }) {
  const headersList = await headers();
  const origin = headersList.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectMongo();
    const { token } = await params;

    const project = await findProject(token);

    // If project is already verified, return error
    if (project.setupVerified) {
      return NextResponse.json(
        {
          error: "Project already verified",
          verified: false,
        },
        {
          status: 400,
          headers: corsHeaders,
        }
      );
    }

    // Update project verification status
    await Project.findByIdAndUpdate(project._id, { setupVerified: true });

    // Create initial statistics record if it doesn't exist
    await Statistics.findOneAndUpdate(
      { projectId: project._id },
      {
        $setOnInsert: {
          totalViews: 0,
          totalCompletions: 0,
          totalCouponsIssued: 0,
          totalCouponsUsed: 0,
          averageTimeSpent: 0,
          conversionRate: 0,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(
      {
        success: true,
        verified: true,
        message: "Project verified successfully",
      },
      {
        headers: corsHeaders,
      }
    );
  } catch (error) {
    console.error("Error verifying project:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      {
        status: error.message === "Project not found" ? 404 : 500,
        headers: corsHeaders,
      }
    );
  }
}

// Handle preflight requests
export async function OPTIONS(request) {
  const headersList = await headers();
  const origin = headersList.get("origin");

  return new Response(null, {
    headers: getCorsHeaders(origin),
  });
}
