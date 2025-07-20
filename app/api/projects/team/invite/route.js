import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import crypto from "crypto";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    let project;
    const body = await request.json().catch(() => ({}));

    // If projectId is provided, use it (team page case)
    if (body.projectId) {
      project = await Project.findById(body.projectId);
    } else {
      // Otherwise find user's project (onboarding case)
      project = await Project.findOne({
        "members.user": session.user.id,
      });
    }

    if (!project) {
      return Response.json({ message: "Project not found" }, { status: 404 });
    }

    // Check if the current user is the owner
    const isOwner = project.members.some(
      (member) =>
        member.user.toString() === session.user.id && member.role === "owner"
    );

    if (!isOwner) {
      return Response.json(
        { message: "Only project owners can generate invite links" },
        { status: 403 }
      );
    }

    // Generate invite token
    const token = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Token expires in 7 days

    // Add invite token to project
    project.inviteTokens.push({
      token,
      inviterId: session.user.id,
      expiresAt,
    });

    await project.save();

    return Response.json({
      success: true,
      projectId: project._id,
      token,
      expiresAt,
    });
  } catch (error) {
    console.error("Error generating invite:", error);
    return Response.json(
      { message: error.message || "Failed to generate invite" },
      { status: 500 }
    );
  }
}
