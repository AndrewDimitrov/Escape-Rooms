import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const { couponId } = await params;

    // Find project containing the coupon
    const project = await Project.findOne({
      "coupons._id": couponId,
    });

    if (!project) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    // Check if user is a member of the project
    const isMember = project.members.some(
      (member) => member.user.toString() === session.user.id
    );
    if (!isMember) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Update the coupon
    const coupon = project.coupons.id(couponId);
    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    coupon.isUsed = false;
    coupon.usedAt = null;

    await project.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking coupon as unused:", error);
    return NextResponse.json(
      { error: error.message || "Failed to mark coupon as unused" },
      { status: 500 }
    );
  }
}
