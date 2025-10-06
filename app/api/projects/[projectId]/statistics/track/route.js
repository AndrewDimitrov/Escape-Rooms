import { headers } from "next/headers";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Statistics from "@/models/Statistics";
import Project from "@/models/Project";
import { getGeoData } from "@/lib/geoip";

function getClientIP(headersList) {
  const forwardedFor = headersList.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }
  return (
    headersList.get("x-real-ip") ||
    headersList.get("cf-connecting-ip") ||
    headersList.get("true-client-ip") ||
    null
  );
}

function getCorsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  };
}

export async function OPTIONS(request) {
  const headersList = await headers();
  const origin = headersList.get("origin");
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function POST(request, { params }) {
  try {
    const { projectId } = await params;
    const headersList = await headers();
    const origin = headersList.get("origin");
    const body = await request.json();
    const { eventType, couponId, seconds, batchData } = body;

    console.log(eventType, couponId, seconds, batchData);

    await connectMongo();

    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404, headers: getCorsHeaders(origin) }
      );
    }

    // Get or create statistics document
    let stats = await Statistics.findOne({ projectId });
    if (!stats) {
      stats = new Statistics({
        projectId,
        totalPageViews: 0,
        totalGameViews: 0,
        totalGameCompletions: 0,
        additionalTimeSpent: [],
        noInteraction: 0,
        coupons: [],
        dailyStats: [],
      });
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Find or create daily stat using UTC
    let dailyStat = stats.dailyStats.find(
      (stat) => stat.date.getTime() === today.getTime()
    );

    if (!dailyStat) {
      dailyStat = {
        date: today,
        pageViews: 0,
        gameViews: 0,
        gameCompletions: 0,
        dailyAdditionalTimeSpent: [],
        noInteraction: 0,
        coupons: [],
      };
      stats.dailyStats.push(dailyStat);
    }

    // Handle different event types
    switch (eventType) {
      case "batch":
        // Handle batched events
        if (batchData) {
          if (batchData.pageView) {
            stats.totalPageViews++;
            dailyStat.pageViews++;
          }

          if (batchData.gameView) {
            stats.totalGameViews++;
            dailyStat.gameViews++;
          }

          if (
            batchData.timeSpent &&
            typeof batchData.timeSpent === "number" &&
            batchData.timeSpent > 0
          ) {
            stats.additionalTimeSpent.push(batchData.timeSpent);
            dailyStat.dailyAdditionalTimeSpent.push(batchData.timeSpent);
            stats.markModified("additionalTimeSpent");
            stats.markModified("dailyStats");
          }

          // Only increment noInteraction if explicitly set to true
          if (batchData.noInteraction === true) {
            stats.noInteraction++;
            dailyStat.noInteraction++;
          }
        }
        break;

      case "pageView":
        stats.totalPageViews++;
        dailyStat.pageViews++;
        break;

      case "gameView":
        stats.totalGameViews++;
        dailyStat.gameViews++;
        break;

      case "gameCompletion":
        if (couponId) {
          // Get project to verify coupon
          const project = await Project.findById(projectId);
          if (!project) {
            return NextResponse.json(
              { error: "Project not found" },
              { status: 404, headers: getCorsHeaders(origin) }
            );
          }

          // Find the coupon in the array
          const couponIndex = stats.coupons.findIndex(
            (c) => c._id.toString() === couponId
          );
          if (couponIndex === -1) {
            return NextResponse.json(
              { error: "Coupon not found" },
              { status: 404, headers: getCorsHeaders(origin) }
            );
          }

          // Get location data
          const ip =
            process.env.NODE_ENV === "development"
              ? "8.8.8.8"
              : getClientIP(headersList);
          const location = await getGeoData(ip);

          if (location) {
            // Add location directly to the coupon
            stats.coupons[couponIndex].locations = {
              generated: {
                ...location,
                timestamp: new Date(),
              },
              used: null,
            };
            stats.markModified("coupons");
          }

          stats.totalGameCompletions++;
          dailyStat.gameCompletions++;
        }
        break;

      case "timeSpent":
        if (typeof seconds === "number" && seconds > 0) {
          stats.additionalTimeSpent.push(seconds);
          dailyStat.dailyAdditionalTimeSpent.push(seconds);
          stats.markModified("additionalTimeSpent");
          stats.markModified("dailyStats");
        }
        break;

      case "noInteraction":
        stats.noInteraction++;
        dailyStat.noInteraction++;
        break;

      default:
        return NextResponse.json(
          { error: "Invalid event type" },
          { status: 400, headers: getCorsHeaders(origin) }
        );
    }

    // Save with retry for version conflicts
    let retries = 3;
    while (retries > 0) {
      try {
        await stats.save();
        break;
      } catch (error) {
        if (error.name === "VersionError" && retries > 1) {
          stats = await Statistics.findOne({ projectId });
          retries--;
          continue;
        }
        throw error;
      }
    }

    return NextResponse.json(
      { success: true },
      { headers: getCorsHeaders(origin) }
    );
  } catch (error) {
    console.error("Error tracking statistics:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500, headers: getCorsHeaders(origin) }
    );
  }
}
