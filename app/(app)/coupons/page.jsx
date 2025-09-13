import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";
import CouponsClient from "./CouponsClient";

export const metadata = {
  title: "Coupons",
  description: "Create and manage discount codes for your escape rooms.",
};

export default async function CouponsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/signup");
  }

  await connectMongo();

  // Fetch the project first
  const project = await Project.findOne({
    "members.user": session.user.id,
  })
    .select("_id embedToken setupVerified")
    .lean();

  if (!project) {
    redirect("/onboarding");
  }

  // Fetch statistics to get coupons
  const stats = await Statistics.findOne({ projectId: project._id })
    .select("coupons")
    .lean();

  // Transform project data - keep coupons and essential project info
  const serializedProject = {
    _id: project._id.toString(),
    embedToken: project.embedToken || null,
    setupVerified: project.setupVerified || false,
    coupons:
      stats?.coupons?.map((coupon) => ({
        id: coupon._id.toString(),
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        expiresAt: coupon.expiresAt.toISOString(),
        isUsed: coupon.isUsed || false,
        usedAt: coupon.usedAt ? coupon.usedAt.toISOString() : null,
        createdAt: coupon.createdAt ? coupon.createdAt.toISOString() : null,
      })) || [],
  };

  return <CouponsClient project={serializedProject} />;
}
