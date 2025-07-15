import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Statistics from "@/models/Statistics";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    await connectMongo();
    const { projectId } = await params;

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

    // Convert ObjectIds to strings and dates to ISO strings
    const serializedStats = {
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

    return NextResponse.json(serializedStats);
  } catch (error) {
    console.error("Error fetching statistics:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
