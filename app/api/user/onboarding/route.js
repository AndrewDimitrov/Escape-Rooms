import { NextResponse } from "next/server";
import { auth } from "auth";
import connectMongo from "@/lib/mongoose";
import User from "@/models/User";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    await connectMongo();

    // Find user and check if onboarding was previously completed
    const user = await User.findById(session.user.id);
    const isFirstCompletion = !user.onboardingCompleted;

    // Update user's onboarding status
    await User.findByIdAndUpdate(session.user.id, {
      onboardingCompleted: true,
    });

    return NextResponse.json({ isFirstCompletion });
  } catch (error) {
    console.error("Error completing onboarding:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
