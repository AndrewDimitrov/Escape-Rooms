import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Statistics from "@/models/Statistics";

export async function POST(req) {
  try {
    await connectMongo();

    const { projectId, daysBack = 7 } = await req.json();

    const stats = await Statistics.findOne({ projectId });
    if (!stats) {
      return NextResponse.json({ success: false, error: "Stats not found" });
    }

    const todayMidnight = new Date();
    todayMidnight.setUTCHours(0, 0, 0, 0);

    for (let i = 1; i <= daysBack; i++) {
      const date = new Date(todayMidnight);
      date.setUTCDate(date.getUTCDate() - i);

      const exists = stats.dailyStats.some(
        (stat) => stat.date.getTime() === date.getTime()
      );
      if (!exists) {
        const pageViews = Math.floor(Math.random() * 50) + 20;
        const gameViews = Math.floor(pageViews * 0.7);
        const gameCompletions = Math.floor(gameViews * 0.5);

        stats.dailyStats.push({
          date,
          pageViews,
          gameViews,
          gameCompletions,
          dailyAdditionalTimeSpent: [],
          noInteraction: 0,
          coupons: [],
        });
      }
    }

    stats.dailyStats.sort((a, b) => a.date - b.date);

    await stats.save();

    return NextResponse.json({ success: true, message: "Backfill complete" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: err.message });
  }
}
