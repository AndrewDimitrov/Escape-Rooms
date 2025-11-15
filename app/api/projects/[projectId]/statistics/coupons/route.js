import { headers } from "next/headers";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Statistics from "@/models/Statistics";
import Project from "@/models/Project";

function getCorsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

export async function OPTIONS(request) {
  const headersList = await headers();
  const origin = headersList.get("origin");
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function POST(request, { params }) {
  try {
    const { projectId } = await params;
    const headersList = await headers();
    const origin = headersList.get("origin");

    await connectMongo();

    // Get project settings
    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404, headers: getCorsHeaders(origin) }
      );
    }

    // Get or create statistics document
    let stats = await Statistics.findOne({ projectId });
    if (!stats) {
      stats = new Statistics({
        projectId,
        totalPageViews: 0,
        totalGameViews: 0,
        totalGameCompletions: 0,
        additionalTimeSpent: [],
        noInteraction: 0,
        coupons: [],
        couponLocations: {
          generated: [],
          used: [],
        },
        dailyStats: [],
      });
    }

    // Generate new coupon using project settings
    const newCoupon = await stats.generateCoupon(
      project.settings.discountType,
      project.settings.discountValue,
      project.settings.couponExpiryDays,
      project.settings.couponCode
    );

    return NextResponse.json(
      { success: true, coupon: newCoupon },
      { headers: getCorsHeaders(origin) }
    );
  } catch (error) {
    console.error("Error generating coupon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: getCorsHeaders(origin) }
    );
  }
}
