import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import CouponsClient from "./CouponsClient";

export default async function CouponsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/signup");
  }

  await connectMongo();

  // Fetch the project with coupons
  const project = await Project.findOne({
    "members.user": session.user.id,
  })
    .select("_id embedToken setupVerified coupons")
    .lean();

  if (!project) {
    redirect("/onboarding");
  }

  // Transform project data - keep coupons and essential project info
  const serializedProject = {
    _id: project._id.toString(),
    embedToken: project.embedToken || null,
    setupVerified: project.setupVerified || false,
    coupons: project.coupons.map((coupon) => ({
      id: coupon._id.toString(),
      code: coupon.code,
      discountPercentage: coupon.discountPercentage,
      expiresAt: coupon.expiresAt.toISOString(),
      isUsed: coupon.isUsed || false,
      usedAt: coupon.usedAt ? coupon.usedAt.toISOString() : null,
    })),
  };

  return <CouponsClient project={serializedProject} />;
}
