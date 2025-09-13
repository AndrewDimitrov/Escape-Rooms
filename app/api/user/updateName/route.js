import { auth } from "auth";
import connectMongo from "@/lib/mongoose";
import User from "@/models/User";

export async function POST(request) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Get the new name from request body
    const { name } = await request.json();

    // Validate the name
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return Response.json({ message: "Name is required" }, { status: 400 });
    }

    if (name.trim().length > 50) {
      return Response.json(
        { message: "Name must be 50 characters or less" },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();

    await connectMongo();

    await User.findByIdAndUpdate(session.user.id, { name: trimmedName });

    // Return success response
    return Response.json(
      {
        message: "Name updated successfully",
        name: trimmedName,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating user name:", error);
    return Response.json(
      {
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
