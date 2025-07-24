import { NextResponse } from "next/server";
import { headers } from "next/headers";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

// Helper function to get CORS headers
const getCorsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin || "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
});

export async function POST(request, { params }) {
  try {
    const headersList = await headers();
    const origin = headersList.get("origin");
    const corsHeaders = getCorsHeaders(origin);

    const { token } = await params;
    if (!token) {
      return NextResponse.json(
        { error: "Token is required" },
        { status: 400, headers: corsHeaders }
      );
    }

    await connectMongo();

    // Find project by embed token
    const project = await Project.findOne({ embedToken: token });
    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    // Generate a new coupon
    const newCoupon = await project.generateCoupon();

    return NextResponse.json(
      {
        success: true,
        coupon: {
          code: newCoupon.code,
          discountPercentage: newCoupon.discountPercentage,
          expiresAt: newCoupon.expiresAt,
        },
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("Error generating coupon:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500, headers: getCorsHeaders(headers().get("origin")) }
    );
  }
}

// Handle preflight requests
export async function OPTIONS(request) {
  const headersList = headers();
  const origin = headersList.get("origin");

  return new Response(null, {
    headers: getCorsHeaders(origin),
  });
}
