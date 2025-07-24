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
    const project = await Project.findOne({ "coupons._id": couponId });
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

    // Find the coupon in the array
    const couponIndex = project.coupons.findIndex(
      (c) => c._id.toString() === couponId
    );
    if (couponIndex === -1) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    const coupon = project.coupons[couponIndex];
    if (coupon.isUsed) {
      return NextResponse.json(
        { error: "Coupon has already been used" },
        { status: 400 }
      );
    }

    // Mark coupon as used
    project.coupons[couponIndex].isUsed = true;
    project.coupons[couponIndex].usedAt = new Date();
    await project.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking coupon as used:", error);
    return NextResponse.json(
      { error: error.message || "Failed to mark coupon as used" },
      { status: 500 }
    );
  }
}
