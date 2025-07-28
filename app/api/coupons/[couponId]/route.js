import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const { couponId } = await params;

    console.log(couponId);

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

    // Find and update the project in one operation to avoid version conflicts
    const result = await Statistics.findOneAndUpdate(
      {
        "coupons._id": couponId,
      },
      {
        $pull: { coupons: { _id: couponId } },
      },
      { new: true }
    );

    if (!result) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete coupon" },
      { status: 500 }
    );
  }
}
