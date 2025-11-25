import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";
import DashboardClient from "./DashboardClient";
import User from "@/models/User";

export const metadata = {
  title: "Dashboard",
  description: "View insights and track your escape room stats.",
};

async function getProjectStats(projectId) {
  const stats = (await Statistics.findOne({ projectId }).lean()) || {
    projectId,
    dailyStats: [],
  };

  return {
    ...stats,
    _id: stats._id?.toString(),
    projectId: stats.projectId?.toString(),
    coupons:
      stats.coupons?.map((coupon) => ({
        id: coupon._id.toString(),
        createdAt: coupon.createdAt ? coupon.createdAt.toISOString() : null,
      })) || [],
    dailyStats:
      stats.dailyStats?.map((stat) => ({
        ...stat,
        date: stat.date?.toISOString(),
      })) || [],
  };
}

export default async function DashboardPage({ searchParams }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/signup");
  }

  await connectMongo();

  // Fetch projects where user is a member
  const projects = await Project.find({
    "members.user": session.user.id,
  })
    .populate({
      path: "members.user",
      model: User,
      select: "name email image",
    })
    .lean();

  // Transform MongoDB objects to plain objects
  const serializedProjects = projects.map((project) => ({
    id: project._id.toString(),
    settings: {
      timezone: project.settings.timezone || "UTC",
    },
    embedToken: project.embedToken || null,
    setupVerified: project.setupVerified || false,
    teamMembersCompleted: project.teamMembersCompleted || false,
  }));

  // Get initial data for the selected project
  const { projectId, callbackUrl } = (await searchParams) || {};

  const selectedProject = projectId
    ? serializedProjects.find((p) => p.id === projectId)
    : serializedProjects[0];

  // Get stats for the selected project
  const stats = selectedProject
    ? await getProjectStats(selectedProject.id)
    : null;

  // Check for callback URL and handle invite acceptance if present
  if (callbackUrl && callbackUrl.includes("/invite/")) {
    const urlParts = callbackUrl.split("?");
    const params = new URLSearchParams(urlParts[1]);
    const inviteToken = params.get("token");
    const inviteProjectId = urlParts[0].split("/invite/")[1];

    if (inviteToken && inviteProjectId) {
      redirect(`/invite/${inviteProjectId}?token=${inviteToken}`);
    }
  }

  // Prepare initial data in the format expected by DashboardClient
  const initialData = selectedProject
    ? {
        project: selectedProject,
        stats,
      }
    : {
        project: {
          settings: {
            timezone: "UTC",
          },
        },
        stats: {
          dailyStats: [],
        },
      };

  return (
    <DashboardClient
      initialData={initialData}
      projects={serializedProjects}
    />
  );
}
