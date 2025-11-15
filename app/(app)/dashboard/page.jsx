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
  };

  return {
    ...stats,
    _id: stats._id?.toString(),
    projectId: stats.projectId?.toString(),
    coupons:
      stats.coupons?.map((coupon) => ({
        id: coupon._id.toString(),
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        expiresAt: coupon.expiresAt.toISOString(),
        isUsed: coupon.isUsed || false,
        usedAt: coupon.usedAt ? coupon.usedAt.toISOString() : null,
        createdAt: coupon.createdAt ? coupon.createdAt.toISOString() : null,
      })) || [],
    couponLocations: {
      generated:
        stats.couponLocations?.generated?.map((loc) => ({
          ...loc,
          coupon: loc.coupon.toString(),
          timestamp: loc.timestamp.toISOString(),
        })) || [],
      used:
        stats.couponLocations?.used?.map((loc) => ({
          ...loc,
          coupon: loc.coupon.toString(),
          timestamp: loc.timestamp.toISOString(),
        })) || [],
    },
    dailyStats:
      stats.dailyStats?.map((stat) => ({
        ...stat,
        date: stat.date?.toISOString(),
        locations: {
          generated:
            stat.locations?.generated?.map((loc) => ({
              ...loc,
              coupon: loc.coupon.toString(),
              timestamp: loc.timestamp.toISOString(),
            })) || [],
          used:
            stat.locations?.used?.map((loc) => ({
              ...loc,
              coupon: loc.coupon.toString(),
              timestamp: loc.timestamp.toISOString(),
            })) || [],
        },
      })) || [],
  };
}

export default async function DashboardPage({ searchParams }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/signup");
  }

  await connectMongo();

  // Get the user to check accessible projects
  const user = await User.findById(session.user.id).lean();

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
    websiteUrl: project.websiteUrl,
    settings: {
      timeSpentEnabled: project.settings.timeSpentEnabled || false,
      timeSpentSeconds: project.settings.timeSpentSeconds || 300,
      exitIntentEnabled: project.settings.exitIntentEnabled || true,
      discounType: project.settings.discounType || "fixed",
      discountValue: project.settings.discountValue || 10,
      couponExpiryDays: project.settings.couponExpiryDays || 7,
      couponCode: project.settings.couponCode || "",
      timezone: project.settings.timezone || "UTC",
    },
    embedToken: project.embedToken || null,
    setupVerified: project.setupVerified || false,
    teamMembersCompleted: project.teamMembersCompleted || false,
    members: project.members.map((member) => ({
      id: member._id.toString(),
      role: member.role,
      addedAt: member.addedAt.toISOString(),
      user: {
        id: member.user._id.toString(),
        name: member.user.name,
        email: member.user.email,
        image: member.user.image,
      },
    })),
    inviteTokens: project.inviteTokens.map((token) => ({
      id: token._id.toString(),
      token: token.token,
      inviterId: token.inviterId.toString(),
      expiresAt: token.expiresAt.toISOString(),
      isUsed: token.isUsed || false,
      usedAt: token.usedAt ? token.usedAt.toISOString() : null,
      usedBy: token.usedBy ? token.usedBy.toString() : null,
    })),
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  }));

  // Transform user data
  const serializedUser = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    hasAccess: user.hasAccess || false,
    projects: serializedProjects.map((p) => p.id),
  };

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
          websiteUrl: "",
          settings: {
            timeSpentEnabled: false,
            timeSpentSeconds: 300,
            exitIntentEnabled: true,
            discountType: "fixed",
            discountValue: 10,
            couponExpiryDays: 7,
            timezone: "UTC",
          },
          members: [],
          inviteTokens: [],
        },
        stats: {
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
        },
      };

  return (
    <DashboardClient
      user={serializedUser}
      initialData={initialData}
      projects={serializedProjects}
    />
  );
}
