import { NextResponse } from "next/server";
import { auth } from "auth";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import User from "@/models/User";
import Statistics from "@/models/Statistics";

// GET single project
export async function GET(request, { params }) {
  try {
    await connectMongo();

    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = params;

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    // Find the project and check if user has access
    const project = await Project.findById(projectId)
      .populate("owner", "name email image")
      .populate("members.user", "name email image")
      .populate("statistics");

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check if user is owner or member
    const isOwner = project.owner._id.toString() === session.user.id;
    const isMember = project.members.some(
      (member) => member.user._id.toString() === session.user.id
    );

    if (!isOwner && !isMember) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    return NextResponse.json({
      project: {
        ...project.toObject(),
        userRole: isOwner ? "owner" : "member",
      },
    });
  } catch (error) {
    console.error("Get project error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PATCH update project
export async function PATCH(request, { params }) {
  try {
    await connectMongo();

    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await params;

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { websiteUrl, settings } = body;

    // Validate required fields
    if (!websiteUrl) {
      return NextResponse.json(
        { error: "Website URL is required" },
        { status: 400 }
      );
    }

    // Find the project and check if user has access
    const project = await Project.findById(projectId);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check if user is owner or member with edit permissions
    const isOwner = project.user?.toString() === session.user.id;
    const memberIndex = project.members.findIndex(
      (member) => member.user === session.user.id
    );
    const isMember = memberIndex !== -1;
    const hasEditPermission =
      isMember && project.members[memberIndex].permissions?.includes("edit");

    if (!isOwner && !hasEditPermission) {
      return NextResponse.json(
        {
          error: "You don't have permission to edit this project",
        },
        { status: 403 }
      );
    }

    // Validate URL format
    try {
      // Add protocol if missing
      const urlToValidate = websiteUrl.startsWith("http")
        ? websiteUrl
        : `https://${websiteUrl}`;

      const url = new URL(urlToValidate);

      // Validate protocol
      if (!["http:", "https:"].includes(url.protocol)) {
        return NextResponse.json(
          { error: "URL must use http or https protocol" },
          { status: 400 }
        );
      }

      // Validate hostname exists and has no spaces
      if (!url.hostname || url.hostname.includes(" ")) {
        return NextResponse.json(
          { error: "Invalid URL format" },
          { status: 400 }
        );
      }
    } catch (error) {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    // Validate settings if provided
    if (settings) {
      const {
        timeSpentEnabled,
        timeSpentSeconds,
        discountType,
        discountValue,
        couponExpiryDays,
        excludedReferrers,
        couponCode, // ADD THIS
      } = settings;

      // Validate discount type
      if (discountType && !["fixed", "percentage"].includes(discountType)) {
        return NextResponse.json(
          {
            error: "Invalid discount type. Must be 'fixed' or 'percentage'",
          },
          { status: 400 }
        );
      }

      // Validate discount value
      if (discountValue !== undefined) {
        const value = parseInt(discountValue);
        if (isNaN(value) || value < 1) {
          return NextResponse.json(
            {
              error: "Discount value must be a positive number",
            },
            { status: 400 }
          );
        }
        if (discountType === "percentage" && value > 100) {
          return NextResponse.json(
            {
              error: "Percentage discount cannot exceed 100%",
            },
            { status: 400 }
          );
        }
        if (discountType === "fixed" && value > 9999) {
          return NextResponse.json(
            {
              error: "Fixed discount cannot exceed $9999",
            },
            { status: 400 }
          );
        }
      }

      // Validate time spent seconds
      if (timeSpentEnabled && timeSpentSeconds !== undefined) {
        const seconds = parseInt(timeSpentSeconds);
        if (isNaN(seconds) || seconds < 1) {
          return NextResponse.json(
            {
              error: "Time spent seconds must be a positive number",
            },
            { status: 400 }
          );
        }
      }

      // Validate coupon expiry days
      if (couponExpiryDays !== undefined) {
        const days = parseInt(couponExpiryDays);
        if (isNaN(days) || days < 1) {
          return NextResponse.json(
            {
              error: "Coupon expiry days must be a positive number",
            },
            { status: 400 }
          );
        }
      }

      // Validate excluded referrers
      if (excludedReferrers !== undefined) {
        if (!Array.isArray(excludedReferrers)) {
          return NextResponse.json(
            {
              error: "Excluded referrers must be an array",
            },
            { status: 400 }
          );
        }

        // Validate each referrer URL format
        for (const referrer of excludedReferrers) {
          if (!referrer || typeof referrer !== "string") {
            return NextResponse.json(
              {
                error: "Each referrer must be a non-empty string",
              },
              { status: 400 }
            );
          }

          try {
            // Try to parse as URL - this handles full URLs with protocols
            let urlToParse = referrer.trim();

            // If no protocol, add https:// for validation
            if (!urlToParse.match(/^https?:\/\//i)) {
              urlToParse = "https://" + urlToParse;
            }

            const parsedUrl = new URL(urlToParse);

            // Validate hostname exists and has at least one dot (domain.tld)
            if (!parsedUrl.hostname || !parsedUrl.hostname.includes(".")) {
              throw new Error("Invalid domain");
            }

            // Check for valid TLD (at least 2 characters)
            const tld = parsedUrl.hostname.split(".").pop();
            if (!tld || tld.length < 2) {
              throw new Error("Invalid TLD");
            }
          } catch (e) {
            return NextResponse.json(
              {
                error: `Invalid referrer URL format: ${referrer}. Please provide a valid domain or full URL (e.g., example.com, https://example.com, www.facebook.com/page)`,
              },
              { status: 400 }
            );
          }
        }

        if (couponCode !== undefined) {
          const trimmedCode = couponCode.trim().toUpperCase();
          if (trimmedCode && !/^[A-Z0-9_-]+$/.test(trimmedCode)) {
            return NextResponse.json(
              {
                error:
                  "Coupon code can only contain letters, numbers, hyphens, and underscores",
              },
              { status: 400 }
            );
          }
          if (trimmedCode.length > 20) {
            return NextResponse.json(
              {
                error: "Coupon code cannot exceed 20 characters",
              },
              { status: 400 }
            );
          }
        }
      }
    }

    // Update the project
    const updateData = {
      websiteUrl,
      updatedAt: new Date(),
    };

    if (settings) {
      updateData.settings = {
        ...project.settings, // Preserve existing settings
        ...settings, // Override with new settings
      };
    }

    const updatedProject = await Project.findByIdAndUpdate(
      projectId,
      updateData,
      { new: true, runValidators: true }
    )
      .populate("user", "name email image")
      .populate("members.user", "name email image");

    if (!updatedProject) {
      return NextResponse.json(
        { error: "Failed to update project" },
        { status: 500 }
      );
    }

    // Update statistics if discount settings changed
    if (
      settings &&
      (settings.discountType ||
        settings.discountValue ||
        settings.couponExpiryDays)
    ) {
      try {
        await Statistics.findOneAndUpdate(
          { projectId: projectId },
          {
            $set: {
              discountType:
                settings.discountType || project.settings.discountType,
              discountValue:
                settings.discountValue || project.settings.discountValue,
              couponExpiryDays:
                settings.couponExpiryDays || project.settings.couponExpiryDays,
              updatedAt: new Date(),
            },
          }
        );
      } catch (statsError) {
        console.error("Failed to update statistics:", statsError);
        // Don't fail the whole request if statistics update fails
      }
    }

    // Log the update activity
    console.log(`Project ${projectId} updated by user ${session.user.id}`);

    return NextResponse.json({
      message: "Project updated successfully",
      project: {
        ...updatedProject.toObject(),
        userRole: isOwner ? "owner" : "member",
      },
    });
  } catch (error) {
    console.error("Update project error:", error);

    // Handle validation errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(
        (err) => err.message
      );
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validationErrors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE project
export async function DELETE(request, { params }) {
  try {
    await connectMongo();

    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = params;

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    // Find the project and check if user is owner
    const project = await Project.findById(projectId);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Only owner can delete project
    if (project.owner.toString() !== session.user.id) {
      return NextResponse.json(
        {
          error: "Only project owner can delete the project",
        },
        { status: 403 }
      );
    }

    // Delete associated statistics
    await Statistics.deleteMany({ projectId: projectId });

    // Delete the project
    await Project.findByIdAndDelete(projectId);

    console.log(`Project ${projectId} deleted by user ${session.user.id}`);

    return NextResponse.json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
