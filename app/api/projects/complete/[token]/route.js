import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";

function getCorsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

export async function OPTIONS(request) {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(request.headers.get("origin")),
  });
}

export async function POST(request, { params }) {
  const origin = request.headers.get("origin");

  try {
    const { token } = await params;

    await connectMongo();

    // Find project by token
    const project = await Project.findOne({ embedToken: token });
    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404, headers: getCorsHeaders(origin) }
      );
    }

    // Get or create statistics document
    let stats = await Statistics.findOne({ projectId: project._id });
    if (!stats) {
      stats = new Statistics({
        projectId: project._id,
        totalPageViews: 0,
        totalGameViews: 0,
        totalGameCompletions: 0,
        additionalTimeSpent: [],
        noInteraction: 0,
        coupons: [],
        dailyStats: [],
      });
    }

    // Generate new coupon using project settings
    const newCoupon = await stats.generateCoupon(
      project.settings.discountType,
      project.settings.discountValue,
      project.settings.couponExpiryDays
    );

    return NextResponse.json(
      { success: true, coupon: newCoupon.toJSON() },
      { headers: getCorsHeaders(origin) }
    );
  } catch (error) {
    console.error("Error completing game:", error);
    return NextResponse.json(
      { error: error.message || "Failed to complete game" },
      { status: 500, headers: getCorsHeaders(origin) }
    );
  }
}
