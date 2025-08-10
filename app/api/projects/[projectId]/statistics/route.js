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

    const { projectId } = await params;
    const body = await request.json();
    const { discountPercentage, couponExpiryDays } = body;

    await connectMongo();

    console.log("Project ID:", projectId);

    // Find project to check permissions - ADD AWAIT HERE
    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    console.log("Project found:", project._id);
    console.log("Project members:", project.members);

    // Check if user is a member of the project
    const isMember = project.members.some(
      (member) => member.user.toString() === session.user.id
    );

    console.log("Is member?", isMember, "User ID:", session.user.id);

    if (!isMember) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Create or update statistics document
    let stats = await Statistics.findOne({ projectId });
    if (!stats) {
      console.log("Creating new statistics document");
      stats = new Statistics({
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
      });
    } else {
      console.log("Statistics document already exists");
    }

    // Save the statistics
    await stats.save();
    console.log("Statistics saved successfully");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error initializing statistics:", error);
    return NextResponse.json(
      { error: error.message || "Failed to initialize statistics" },
      { status: 500 }
    );
  }
}

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    const { searchParams } = new URL(request.url);
    const timeframe = searchParams.get("timeframe") || "all"; // day, week, month, year, all
    const type = searchParams.get("type") || "all"; // generated, used, all
    const view = searchParams.get("view") || "summary"; // summary, locations, detailed

    const stats = await Statistics.findOne({ projectId: params.projectId });
    if (!stats) {
      return NextResponse.json(
        { error: "Statistics not found" },
        { status: 404 }
      );
    }

    const now = new Date();
    const timeframes = {
      day: new Date(now - 24 * 60 * 60 * 1000),
      week: new Date(now - 7 * 24 * 60 * 60 * 1000),
      month: new Date(now - 30 * 24 * 60 * 60 * 1000),
      year: new Date(now - 365 * 24 * 60 * 60 * 1000),
      all: new Date(0),
    };

    const startDate = timeframes[timeframe] || timeframes.all;

    if (view === "locations") {
      const locations = await Statistics.getLocationStats(
        params.projectId,
        type,
        timeframe
      );
      return NextResponse.json({ locations });
    }

    if (view === "detailed") {
      const dailyStats = stats.dailyStats
        .filter((stat) => stat.date >= startDate)
        .sort((a, b) => b.date - a.date);

      return NextResponse.json({ dailyStats });
    }

    // Summary view
    const periodStats = stats.getStatsForPeriod(startDate, now);

    return NextResponse.json({
      summary: {
        pageViews: periodStats.pageViews,
        gameViews: periodStats.gameViews,
        gameCompletions: periodStats.gameCompletions,
        totalTimeSpent: periodStats.totalTimeSpent,
        averageAdditionalTimeSpent: periodStats.averageAdditionalTimeSpent,
        noInteraction: periodStats.noInteraction,
      },
      timeframe,
    });
  } catch (error) {
    console.error("Error fetching statistics:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch statistics" },
      { status: 500 }
    );
  }
}
