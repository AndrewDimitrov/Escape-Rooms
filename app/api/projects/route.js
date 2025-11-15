import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";
import User from "@/models/User";
import crypto from "crypto";

// URL validation helper
const validateUrl = (url) => {
  try {
    const parsedUrl = new URL(url);
    // Check if it's localhost or IP
    const hostname = parsedUrl.hostname;
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)
    ) {
      return parsedUrl.protocol === "http:";
    }
    // For all other URLs, require HTTPS
    return parsedUrl.protocol === "https:";
  } catch (e) {
    return false;
  }
};

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    // Find all projects where the user is a member
    const projects = await Project.find({
      "members.user": session.user.id,
    })
      .populate({
        path: "members.user",
        model: User,
        select: "name email image",
      })
      .lean();

    // Fetch statistics for each project
    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const stats = await Statistics.findOne({
          projectId: project._id,
        }).lean();

        return {
          id: project._id.toString(),
          websiteUrl: project.websiteUrl,
          settings: project.settings,
          embedToken: project.embedToken,
          setupVerified: project.setupVerified,
          teamMembersCompleted: project.teamMembersCompleted,
          members: project.members.map((member) => ({
            _id: member._id.toString(),
            user: {
              _id: member.user._id.toString(),
              name: member.user.name,
              email: member.user.email,
              image: member.user.image,
            },
            role: member.role,
            addedAt: member.addedAt.toISOString(),
          })),
          inviteTokens: (project.inviteTokens || []).map((token) => ({
            token: token.token,
            inviterId: token.inviterId.toString(),
            expiresAt: token.expiresAt.toISOString(),
            isUsed: token.isUsed,
            usedAt: token.usedAt ? token.usedAt.toISOString() : null,
            usedBy: token.usedBy ? token.usedBy.toString() : null,
          })),
          statistics: stats
            ? {
                totalPageViews: stats.totalPageViews,
                totalGameViews: stats.totalGameViews,
                totalGameCompletions: stats.totalGameCompletions,
                noInteraction: stats.noInteraction,
                additionalTimeSpent: stats.additionalTimeSpent,
                coupons:
                  stats.coupons?.map((coupon) => ({
                    code: coupon.code,
                    discountType: coupon.discountType,
                    discountValue: coupon.discountValue,
                    expiresAt: coupon.expiresAt.toISOString(),
                    isUsed: coupon.isUsed,
                    usedAt: coupon.usedAt ? coupon.usedAt.toISOString() : null,
                    locations: coupon.locations,
                  })) || [],
                dailyStats:
                  stats.dailyStats?.map((stat) => ({
                    date: stat.date.toISOString(),
                    pageViews: stat.pageViews,
                    gameViews: stat.gameViews,
                    gameCompletions: stat.gameCompletions,
                    dailyAdditionalTimeSpent: stat.dailyAdditionalTimeSpent,
                    noInteraction: stat.noInteraction,
                  })) || [],
              }
            : null,
          updatedAt: project.updatedAt.toISOString(),
        };
      })
    );

    return NextResponse.json({ projects: projectsWithStats });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const { websiteUrl, settings } = await request.json();

    // Validate required fields
    if (!websiteUrl) {
      return NextResponse.json(
        { error: "Website URL is required" },
        { status: 400 }
      );
    }

    // Validate URL format and protocol
    if (!validateUrl(websiteUrl)) {
      return NextResponse.json(
        {
          error:
            "Invalid URL. Use http:// for localhost/IP and https:// for domains",
        },
        { status: 400 }
      );
    }

    // Check if user already has a project
    const existingProject = await Project.findOne({
      "members.user": session.user.id,
    });

    if (existingProject) {
      return NextResponse.json(
        { error: "You already have a project" },
        { status: 400 }
      );
    }

    // Validate time spent settings if enabled
    if (
      settings?.timeSpentEnabled &&
      (typeof settings.timeSpentSeconds !== "number" ||
        settings.timeSpentSeconds < 0)
    ) {
      return NextResponse.json(
        { error: "Time spent must be a positive number" },
        { status: 400 }
      );
    }

    if (settings?.excludedReferrers !== undefined) {
      if (!Array.isArray(settings.excludedReferrers)) {
        return NextResponse.json(
          { error: "Excluded referrers must be an array" },
          { status: 400 }
        );
      }

      const urlPattern = /^[a-zA-Z0-9][a-zA-Z0-9-_.]*\.[a-zA-Z]{2,}$/;
      for (const referrer of settings.excludedReferrers) {
        if (referrer && !urlPattern.test(referrer)) {
          return NextResponse.json(
            { error: `Invalid referrer URL format: ${referrer}` },
            { status: 400 }
          );
        }
      }
    }

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    // Create new project
    const project = await Project.create({
      user: session.user.id,
      websiteUrl,
      settings: {
        timeSpentEnabled: settings?.timeSpentEnabled ?? false,
        timeSpentSeconds: settings?.timeSpentSeconds ?? 300,
        exitIntentEnabled: settings?.exitIntentEnabled ?? true,
        excludedReferrers: settings?.excludedReferrers ?? [],
        discountType: settings?.discountType ?? "fixed",
        discountValue: settings?.discountValue ?? 10,
        couponExpiryDays: settings?.couponExpiryDays ?? 7,
        couponCode: settings?.couponCode ?? "",
        timezone,
      },
      embedToken: crypto.randomUUID(),
      members: [
        {
          user: session.user.id,
          role: "owner",
          addedAt: new Date(),
        },
      ],
    });

    // Populate member details
    await project.populate({
      path: "members.user",
      model: User,
      select: "name email image",
    });

    // Transform response
    const serializedProject = {
      _id: project._id.toString(),
      websiteUrl: project.websiteUrl,
      settings: project.settings,
      embedToken: project.embedToken,
      members: project.members.map((member) => ({
        ...member,
        user: {
          ...member.user.toObject(),
          _id: member.user._id.toString(),
        },
      })),
    };

    return NextResponse.json({
      success: true,
      project: serializedProject,
    });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create project" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    await connectMongo();

    // Find project where user is a member
    const project = await Project.findOne({
      "members.user": session.user.id,
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Only allow updating certain fields
    const allowedUpdates = ["websiteUrl", "settings"];
    const updates = {};
    for (const key of allowedUpdates) {
      if (key in data) {
        updates[key] = data[key];
      }
    }

    // Update project with new data
    Object.assign(project, updates);
    await project.save();

    // Transform response
    const serializedProject = {
      id: project._id.toString(),
      websiteUrl: project.websiteUrl,
      settings: project.settings,
      embedToken: project.embedToken,
      members: project.members.map((member) => ({
        ...member,
        user: member.user.toString(),
      })),
    };

    return NextResponse.json({ success: true, project: serializedProject });
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update project" },
      { status: 500 }
    );
  }
}
