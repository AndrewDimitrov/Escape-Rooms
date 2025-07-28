import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";

export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const { couponId } = await params;

    // Find statistics containing the coupon
    const stats = await Statistics.findOne({ "coupons._id": couponId });
    if (!stats) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    // Find project to check permissions
    const project = await Project.findById(stats.projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check if user is a member of the project
    const isMember = project.members.some(
      (member) => member.user.toString() === session.user.id
    );
    if (!isMember) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const coupon = stats.coupons.id(couponId);
    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    if (!coupon.isUsed) {
      return NextResponse.json(
        { error: "Coupon is already unused" },
        { status: 400 }
      );
    }

    // Revert state
    coupon.isUsed = false;
    coupon.usedAt = null;

    await stats.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking coupon as unused:", error);
    return NextResponse.json(
      { error: error.message || "Failed to mark coupon as unused" },
      { status: 500 }
    );
  }
}
