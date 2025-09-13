import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";
import Statistics from "@/models/Statistics";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectMongo();

    // Get query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page")) || 1;
    const itemsPerPage = parseInt(url.searchParams.get("itemsPerPage")) || 12;
    const search = url.searchParams.get("search") || "";
    const projectId = url.searchParams.get("projectId");

    // Find project to check permissions
    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Check if user is a member of the project
    const isMember = project.members.some(
      (member) => member.user.toString() === session.user.id
    );
    if (!isMember) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Get coupons from statistics
    const stats = await Statistics.findOne({ projectId })
      .select("coupons")
      .lean();
    let filteredCoupons = stats?.coupons || [];

    // Filter by search term
    if (search) {
      const searchRegex = new RegExp(search, "i");
      filteredCoupons = filteredCoupons.filter((coupon) =>
        searchRegex.test(coupon.code)
      );
    }

    // Sort coupons by creation date (newest first)
    filteredCoupons.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Calculate pagination
    const total = filteredCoupons.length;
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedCoupons = filteredCoupons.slice(startIndex, endIndex);

    // Transform coupons for response
    const serializedCoupons = paginatedCoupons.map((coupon) => ({
      id: coupon._id.toString(),
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      expiresAt: coupon.expiresAt,
      isUsed: coupon.isUsed || false,
      usedAt: coupon.usedAt,
      createdAt: coupon.createdAt,
    }));

    return NextResponse.json({
      coupons: serializedCoupons,
      total,
      page,
      totalPages: Math.ceil(total / itemsPerPage),
    });
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch coupons" },
      { status: 500 }
    );
  }
}
