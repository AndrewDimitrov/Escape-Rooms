import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import Feedback from "@/models/Feedback";

export async function POST(req) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { message, type } = await req.json();

    if (!message?.trim()) {
      return NextResponse.json(
        { error: "Feedback is required" },
        { status: 400 }
      );
    }

    if (!type || !["bug", "feature", "other"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid feedback type" },
        { status: 400 }
      );
    }

    const newFeedback = new Feedback({
      userName: session.user.name,
      userEmail: session.user.email,
      feedbackType: type,
      message,
    });

    console.log(newFeedback);
    await newFeedback.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Feedback submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit feedback" },
      { status: 500 }
    );
  }
}
