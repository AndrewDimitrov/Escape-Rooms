import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import connectMongo from "@/lib/mongoose";
import User from "@/models/User";
import DashboardClient from "./DashboardClient";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";

async function getUser() {
  const session = await auth();

  if (!session?.user) {
    redirect("/signin");
  }

  await connectMongo();
  const user = await User.findById(session.user.id).lean();

  if (!user) {
    redirect("/signin");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image,
    hasAccess: user.hasAccess,
    onboardingCompleted: user.onboardingCompleted,
  };
}

async function getProjects() {
  await connectMongo();
  const projects = await Project.find().lean();
  return projects.map((project) => ({
    ...project,
    _id: project._id.toString(),
    user: project.user.toString(), // Convert ObjectId to string
    createdAt: project.createdAt?.toISOString(),
    updatedAt: project.updatedAt?.toISOString(),
    coupons: project.coupons.map((coupon) => ({
      ...coupon,
      _id: coupon._id?.toString(),
      expiresAt: coupon.expiresAt?.toISOString(),
    })),
  }));
}

async function getStats(projectId) {
  await connectMongo();
  const stats = (await Statistics.findOne({ projectId }).lean()) || {
    projectId,
    totalViews: 0,
    totalCompletions: 0,
    totalCouponsIssued: 0,
    totalCouponsUsed: 0,
    averageTimeSpent: 0,
    conversionRate: 0,
    dailyStats: [],
  };

  return {
    ...stats,
    _id: stats._id?.toString(),
    projectId: stats.projectId?.toString(),
    dailyStats:
      stats.dailyStats?.map((stat) => ({
        ...stat,
        _id: stat._id?.toString(),
        date: stat.date?.toISOString(),
      })) || [],
  };
}

export default async function DashboardPage() {
  const [user, projects] = await Promise.all([getUser(), getProjects()]);

  // Get stats for the first project if it exists
  const firstProject = projects[0];
  const stats = firstProject ? await getStats(firstProject._id) : null;

  const initialData = {
    project: firstProject || {
      websiteUrl: "",
      settings: {
        popupTiming: 120,
        exitIntentEnabled: true,
      },
      coupons: [],
    },
    stats: stats || {
      totalViews: 0,
      totalCompletions: 0,
      totalCouponsIssued: 0,
      totalCouponsUsed: 0,
      averageTimeSpent: 0,
      conversionRate: 0,
      dailyStats: [],
    },
  };

  return (
    <DashboardClient
      user={{ ...user, projects: projects.map((p) => p._id) }}
      initialData={initialData}
      projects={projects}
    />
  );
}
