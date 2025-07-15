import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import crypto from "crypto";

// URL validation helper
const validateUrl = (url) => {
  try {
    const parsedUrl = new URL(url);

    // Check if it's localhost or IP
    const hostname = parsedUrl.hostname;
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)
    ) {
      return parsedUrl.protocol === "http:";
    }

    // For all other URLs, require HTTPS
    return parsedUrl.protocol === "https:";
  } catch (e) {
    return false;
  }
};

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    // Find all projects for the user
    const projects = await Project.find({ user: session.user.id });

    // Transform projects to plain objects
    const transformedProjects = projects.map((project) => ({
      id: project._id.toString(),
      websiteUrl: project.websiteUrl,
      settings: project.settings,
      embedToken: project.embedToken,
      coupons: project.coupons.map((coupon) => ({
        id: coupon._id.toString(),
        code: coupon.code,
        discountPercentage: coupon.discountPercentage,
        expiresAt: coupon.expiresAt,
        isUsed: coupon.isUsed,
        usedAt: coupon.usedAt,
      })),
    }));

    return NextResponse.json(transformedProjects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();
    const {
      websiteUrl,
      exitIntentEnabled,
      timeSpentEnabled,
      timeSpentSeconds,
      coupon,
    } = await request.json();

    // Validate required fields
    if (!websiteUrl) {
      return NextResponse.json(
        { error: "Website URL is required" },
        { status: 400 }
      );
    }

    // Validate URL format and protocol
    if (!validateUrl(websiteUrl)) {
      return NextResponse.json(
        {
          error:
            "Invalid URL. Use http:// for localhost/IP and https:// for domains",
        },
        { status: 400 }
      );
    }

    // Validate time spent settings if enabled
    if (
      timeSpentEnabled &&
      (typeof timeSpentSeconds !== "number" || timeSpentSeconds < 0)
    ) {
      return NextResponse.json(
        { error: "Time spent must be a positive number" },
        { status: 400 }
      );
    }

    // Validate coupon data
    if (
      !coupon ||
      !coupon.code ||
      !coupon.discountPercentage ||
      !coupon.expiresAt
    ) {
      return NextResponse.json(
        { error: "Invalid coupon data" },
        { status: 400 }
      );
    }

    // Generate a unique embed token
    const embedToken = crypto.randomUUID();

    // Create new project with initial coupon
    const project = new Project({
      user: session.user.id,
      websiteUrl,
      settings: {
        timeSpentEnabled,
        timeSpentSeconds,
        exitIntentEnabled,
      },
      embedToken,
      coupons: [
        {
          code: coupon.code,
          discountPercentage: coupon.discountPercentage,
          expiresAt: coupon.expiresAt,
        },
      ],
    });

    await project.save();

    return NextResponse.json({
      success: true,
      project: {
        id: project._id.toString(),
        websiteUrl: project.websiteUrl,
        settings: project.settings,
        embedToken: project.embedToken,
        coupon: project.coupons[0],
      },
    });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create project" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    await connectMongo();

    const user = await User.findOne({ email: session.user.email });
    const project = await Project.findOne({ userId: user._id });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Update project with new data
    Object.assign(project, data);
    await project.save();

    return NextResponse.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}
