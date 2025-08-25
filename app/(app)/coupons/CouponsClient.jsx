"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import React from "react";
import Image from "next/image";
import { toast } from "@/lib/toast";
import { useSearchParams } from "next/navigation";

export default function CouponsClient({ project }) {
  const [isLoading, setIsLoading] = useState(true);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchParams = useSearchParams();
  const [currentPage, setCurrentPage] = useState(() => {
    const pageFromURL = parseInt(searchParams.get("page"));
    return !isNaN(pageFromURL) ? pageFromURL : 1;
  });
  const [totalPages, setTotalPages] = useState(1);
  const [coupons, setCoupons] = useState(project?.coupons || []);
  const [selectedCoupons, setSelectedCoupons] = useState(new Set());
  const [sortDirection, setSortDirection] = useState("desc");
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    if (typeof window !== "undefined") {
      // First try to get the last used page size
      const savedPageSize = sessionStorage.getItem("couponsPerPage");
      if (savedPageSize) {
        return parseInt(savedPageSize);
      }
      return 12; // default if not found
    }
    return 12;
  });
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { ids: [], isBulk: boolean }
  const [tempPageInput, setTempPageInput] = useState("");
  const [tempSearchQuery, setTempSearchQuery] = useState("");
  const [isPageReady, setIsPageReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const hasShownToast = useRef(false);
  const modalRef = useRef(null);

  useEffect(() => {
    setIsPageReady(true);
    setMounted(true); // Mark as mounted after the initial render
  }, []);

  useEffect(() => {
    if (!project?.setupVerified && !hasShownToast.current) {
      toast(
        "warning",
        "Please complete the onboarding process to access all features.",
        {
          title: "Onboarding Required",
          duration: 7000,
        }
      );
      hasShownToast.current = true;
    }
  }, [project?.setupVerified]);

  // Set initial total pages based on project coupons
  useEffect(() => {
    if (project?.coupons) {
      setTotalPages(Math.ceil(project.coupons.length / itemsPerPage));
    }
  }, [project?.coupons, itemsPerPage]);

  // Handle items per page change
  const handleItemsPerPageChange = (newValue) => {
    const oldValue = itemsPerPage;
    const currentFirstItem = (currentPage - 1) * oldValue + 1;
    const newPage = Math.ceil(currentFirstItem / newValue);

    setItemsPerPage(newValue);
    sessionStorage.setItem("couponsPerPage", newValue.toString());
    setCurrentPage(newPage);
  };

  // Fetch coupons with search and pagination
  const fetchCoupons = useCallback(
    async (page = 1, search = "") => {
      if (!project?._id) return;
      try {
        setIsLoading(true);
        const response = await fetch(
          `/api/coupons?page=${page}&search=${search}&projectId=${project._id}&itemsPerPage=${itemsPerPage}`
        );
        if (response.ok) {
          const data = await response.json();
          setCoupons(data.coupons);
          setTotalPages(data.totalPages);

          // If current page is beyond total pages, redirect to last page
          if (page > data.totalPages && data.totalPages > 0) {
            setCurrentPage(data.totalPages);
          }
        }
      } catch (error) {
        console.error("Error fetching coupons:", error);
        toast("error", "Something went wrong. Please try again later.", {
          title: "Failed to fetch coupons!",
          duration: 7000,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [itemsPerPage]
  );

  // Handle page changes and URL updates
  useEffect(() => {
    if (!isPageReady || !mounted) return;

    const params = new URLSearchParams(window.location.search);
    params.set("page", currentPage.toString());
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params.toString()}`
    );

    // Only fetch if we have a project ID
    if (currentPage !== 1 || project?._id) {
      fetchCoupons(currentPage, searchQuery);
    }
  }, [currentPage, searchQuery]); // Remove fetchCoupons from dependencies

  // Handle items per page changes
  useEffect(() => {
    if (project?.coupons) {
      const totalItems = project.coupons.length;
      const maxPages = Math.ceil(totalItems / itemsPerPage);

      // If current page is beyond max pages, adjust it
      if (currentPage > maxPages && maxPages > 0) {
        setCurrentPage(maxPages);
      } else {
        // Force a refresh with new itemsPerPage
        fetchCoupons(currentPage, searchQuery);
      }
    }
  }, [itemsPerPage, project?.coupons]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showVerifyModal &&
        modalRef.current &&
        !modalRef.current.contains(event.target)
      ) {
        setShowVerifyModal(false);
        setVerifyCode("");
        setVerifyResult(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showVerifyModal]);

  // Handle click outside for delete modal
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDeleteModal && !event.target.closest(".delete-modal-content")) {
        setShowDeleteModal(false);
        setDeleteTarget(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDeleteModal]);

  // Toggle sort direction
  const toggleSort = () => {
    setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"));
  };

  // Handle row selection
  const toggleRowSelection = (couponId) => {
    setSelectedCoupons((prev) => {
      const newSelection = new Set(prev);
      if (newSelection.has(couponId)) {
        newSelection.delete(couponId);
      } else {
        newSelection.add(couponId);
      }
      return newSelection;
    });
  };

  // Handle select all on current page
  const toggleSelectAll = () => {
    if (selectedCoupons.size === displayCoupons.length) {
      setSelectedCoupons(new Set());
    } else {
      setSelectedCoupons(new Set(displayCoupons.map((coupon) => coupon.id)));
    }
  };

  // Handle bulk actions
  const handleBulkAction = async (action) => {
    if (selectedCoupons.size === 0) return;

    if (action === "delete") {
      setDeleteTarget({ ids: Array.from(selectedCoupons), isBulk: true });
      setShowDeleteModal(true);
      return;
    }

    const actionMap = {
      markUsed: { endpoint: "use", method: "POST", isUsed: true },
      markUnused: { endpoint: "unused", method: "POST", isUsed: false },
    };

    if (!actionMap[action]) return;

    const { endpoint, method, isUsed } = actionMap[action];
    const selectedIds = Array.from(selectedCoupons);

    // Filter coupons based on current state
    const applicableCoupons = selectedIds.filter((id) => {
      const coupon = coupons.find((c) => c.id === id);
      return coupon && coupon.isUsed !== isUsed;
    });

    if (applicableCoupons.length === 0) {
      toast(
        "error",
        `No coupons to ${
          action === "markUsed" ? "mark as used" : "mark as unused"
        }`,
        {
          title: "No coupons available",
          duration: 5000,
        }
      );
      return;
    }

    try {
      const promises = applicableCoupons.map(async (couponId) => {
        const response = await fetch(`/api/coupons/${couponId}/${endpoint}`, {
          method,
        });
        if (!response.ok) {
          throw new Error(`Failed to ${action} coupon ${couponId}`);
        }
        return couponId;
      });

      await Promise.all(promises);

      // Update local state based on action
      setCoupons((prev) =>
        prev.map((coupon) => {
          if (applicableCoupons.includes(coupon.id)) {
            return {
              ...coupon,
              isUsed,
              usedAt: isUsed ? new Date().toISOString() : null,
            };
          }
          return coupon;
        })
      );

      setSelectedCoupons(new Set());

      toast(
        "success",
        `Successfully ${
          action === "markUsed" ? "marked as used" : "marked as unused"
        } ${applicableCoupons.length} coupon${
          applicableCoupons.length > 1 ? "s" : ""
        }`,
        {
          title: "Coupons updated",
          duration: 5000,
        }
      );
    } catch (error) {
      console.error(`Error performing bulk action ${action}:`, error);

      toast(
        "error",
        "We couldn’t complete the bulk action. Please try again.",
        {
          title: "Failed to perform bulk action!",
          duration: 7000,
        }
      );
    }
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      setCurrentPage(newPage);
    }
  };

  // Handle search on Enter key
  const handleSearch = (e) => {
    if (e.key === "Enter") {
      setCurrentPage(1); // Reset to first page when searching
      fetchCoupons(1, searchQuery);
    }
  };

  // Handle page input key press
  const handlePageInputKeyPress = (e) => {
    if (e.key === "Enter") {
      const pageNum = parseInt(tempPageInput);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
        setCurrentPage(pageNum);
      }
      e.target.blur();
    }
  };

  // Handle search key press
  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      setSearchQuery(tempSearchQuery);
      setCurrentPage(1);
    }
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      const promises = deleteTarget.ids.map(async (couponId) => {
        const response = await fetch(`/api/coupons/${couponId}`, {
          method: "DELETE",
        });
        if (!response.ok)
          throw new Error(`Failed to delete coupon ${couponId}`);
        return couponId;
      });

      await Promise.all(promises);

      // Update local state
      setCoupons((prev) =>
        prev.filter((coupon) => !deleteTarget.ids.includes(coupon.id))
      );

      setSelectedCoupons(new Set());

      toast(
        "success",
        `Successfully deleted ${
          deleteTarget.isBulk ? deleteTarget.ids.length + " coupons" : "coupon"
        }`,
        {
          title: deleteTarget.isBulk
            ? "Coupons deleted successfully!"
            : "Coupon deleted successfully",
          duration: 5000,
        }
      );

      setSelectedCoupons(new Set());
    } catch (error) {
      console.error("Error deleting coupon(s):", error);
      toast(
        "error",
        "Something went wrong while trying to delete. Please try again.",
        {
          title: "Deletion failed",
          duration: 7000,
        }
      );
    } finally {
      setShowDeleteModal(false);
      setDeleteTarget(null);
    }
  };

  // Modify handleDeleteCoupon to show modal
  const handleDeleteCoupon = (couponId) => {
    setDeleteTarget({ ids: [couponId], isBulk: false });
    setShowDeleteModal(true);
    setOpenMenuId(null);
  };

  // Get current page coupons with sorting
  const getCurrentPageCoupons = useCallback(() => {
    let sortedCoupons = coupons;

    sortedCoupons.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.expiresAt);
      const dateB = new Date(b.createdAt || b.expiresAt);
      return sortDirection === "desc" ? dateB - dateA : dateA - dateB;
    });

    return sortedCoupons; // Don't slice again
  }, [
    coupons,
    currentPage,
    project?.coupons,
    searchQuery,
    sortDirection,
    itemsPerPage,
  ]);

  const displayCoupons = getCurrentPageCoupons();

  const handleVerifyCoupon = async () => {
    try {
      const coupon = coupons.find(
        (c) => c.code.toUpperCase() === verifyCode.toUpperCase()
      );

      if (!coupon) {
        setVerifyResult({ valid: false, message: "Invalid coupon code" });
        return;
      }

      if (coupon.isUsed) {
        setVerifyResult({
          valid: false,
          message: "This coupon has already been used",
        });
        return;
      }

      const now = new Date();
      if (new Date(coupon.expiresAt) < now) {
        setVerifyResult({ valid: false, message: "This coupon has expired" });
        return;
      }

      setVerifyResult({
        valid: true,
        message: `Valid coupon for ${coupon.discountPercentage}% off!`,
        coupon,
      });

      // Ask user if they want to mark the coupon as used
      if (confirm("Would you like to mark this coupon as used?")) {
        try {
          const response = await fetch(`/api/coupons/${coupon.id}/use`, {
            method: "POST",
          });

          if (!response.ok) {
            throw new Error("Failed to mark coupon as used");
          }

          // Update the coupon in the list
          setCoupons((prevCoupons) =>
            prevCoupons.map((c) =>
              c.id === coupon.id
                ? { ...c, isUsed: true, usedAt: new Date().toISOString() }
                : c
            )
          );
          toast("success", "Coupon has been marked as used.", {
            title: "Success",
            duration: 5000,
          });
        } catch (error) {
          console.error("Error marking coupon as used:", error);
          toast(
            "error",
            "Could not mark the coupon as used. Please try again.",
            {
              title: "Action failed",
              duration: 7000,
            }
          );
        }
      }
    } catch (error) {
      console.error("Error verifying coupon:", error);
      setVerifyResult({ valid: false, message: "Error verifying coupon" });
    }
  };

  const handleGenerateCoupon = async () => {
    if (!project?.embedToken) {
      toast("warning", "Please finish the onboarding process to continue.", {
        title: "Onboarding required",
        duration: 7000,
      });
      return;
    }

    if (!project?.setupVerified) {
      toast("warning", "Please finish the onboarding process to continue.", {
        title: "Onboarding required",
        duration: 7000,
      });
      return;
    }

    try {
      setIsGenerating(true);
      const response = await fetch(
        "/api/projects/complete/" + project.embedToken,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate coupon");
      }

      const data = await response.json();
      if (data.success && data.coupon) {
        console.log("Generated Coupon:", data.coupon); // <-- Add this line to log the coupon

        // Add the new coupon to the list
        setCoupons((prevCoupons) => [
          {
            ...data.coupon,
            isUsed: false,
            usedAt: null,
            createdAt: new Date(),
          },
          ...prevCoupons,
        ]);
        toast("success", "New coupon generated successfully!", {
          title: "Generated coupon!",
          duration: 5000,
        });
      }
    } catch (error) {
      console.error("Error generating coupon:", error);
      toast("error", "Failed to generate coupon", {
        title: "Generation failed",
        duration: 7000,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMarkAsUsed = async (couponId) => {
    try {
      const response = await fetch(`/api/coupons/${couponId}/use`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to mark coupon as used");
      }

      // Update the coupon in the list
      setCoupons((prevCoupons) =>
        prevCoupons.map((coupon) =>
          coupon.id === couponId
            ? { ...coupon, isUsed: true, usedAt: new Date() }
            : coupon
        )
      );
      toast("success", "Coupon marked as used", {
        title: "Success!",
        duration: 5000,
      });
    } catch (error) {
      console.error("Error marking coupon as used:", error);
      toast("error", "Failed to mark coupon as used", {
        title: "Update failed",
        duration: 7000,
      });
    }
  };

  const handleMarkAsUnused = async (couponId) => {
    try {
      const response = await fetch(`/api/coupons/${couponId}/unused`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to mark coupon as unused");
      }

      // Update the coupon in the list
      setCoupons((prevCoupons) =>
        prevCoupons.map((coupon) =>
          coupon.id === couponId
            ? { ...coupon, isUsed: false, usedAt: null }
            : coupon
        )
      );
      toast("success", "Coupon marked as unused", {
        title: "Success!",
        duration: 5000,
      });
    } catch (error) {
      console.error("Error marking coupon as unused:", error);
      toast("error", "Failed to mark coupon as unused", {
        title: "Update failed",
        duration: 7000,
      });
    }
  };

  return (
    <>
      {/* Header */}
      <header className="bg-[var(--header-bg)] border-b border-[var(--primary-border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[rgb(var(--primary-text-color))]">
            Coupons
          </h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-[var(--secondary-bg)] border border-[var(--primary-border-color)] rounded-lg p-6 transition-all">
          {/* Search and Actions */}
          <div className="mb-6 space-y-4">
            {/* First row: Coupon count and search */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-[rgb(var(--primary-text-color))] text-xl font-bold">
                {selectedCoupons.size}{" "}
                {selectedCoupons.size !== 1 ? "Coupons" : "Coupon"}
              </p>
              <div className="relative flex-1 sm:flex-none sm:min-w-[240px] sm:max-w-[300px]">
                <input
                  type="text"
                  value={tempSearchQuery}
                  onChange={(e) => setTempSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyPress}
                  placeholder="Search coupons..."
                  className="w-full bg-[var(--component-bg)] text-[rgb(var(--primary-text-color))] pl-10 pr-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--primary-accent)] border border-[var(--primary-border-color)]"
                />
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[rgb(var(--text-secondary))]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>

            {/* Second row: Action buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleBulkAction("markUnused")}
                  className="px-3 py-1.5 text-sm bg-[var(--success-bg)] text-[var(--success-text)] rounded-md hover:opacity-80 transition-opacity flex items-center"
                >
                  <Image
                    src="/undo.svg"
                    alt="Mark Unused"
                    width={16}
                    height={16}
                    className="mr-1.5"
                  />
                  Mark Unused
                </button>
                <button
                  onClick={() => handleBulkAction("markUsed")}
                  className="px-3 py-1.5 text-sm bg-[var(--component-bg)] text-[rgb(var(--primary-text-color))] rounded-md hover:opacity-80 transition-opacity flex items-center"
                >
                  <Image
                    src="/used.svg"
                    alt="Mark Used"
                    width={16}
                    height={16}
                    className="mr-1.5"
                  />
                  Mark Used
                </button>
                <button
                  onClick={() => handleBulkAction("delete")}
                  className="px-3 py-1.5 text-sm bg-[var(--danger-bg)] text-[var(--danger-text)] rounded-md hover:opacity-80 transition-opacity flex items-center"
                >
                  <svg
                    className="w-4 h-4 mr-1.5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Delete
                </button>
              </div>
              <div className="flex flex-wrap gap-3 justify-end">
                <button
                  onClick={handleGenerateCoupon}
                  disabled={isGenerating}
                  className="px-4 py-2 bg-[var(--success-bg)] text-[var(--success-text)] rounded-md hover:opacity-80 transition-opacity disabled:opacity-50 whitespace-nowrap flex items-center"
                >
                  <svg
                    className="w-5 h-5 mr-1.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  {isGenerating ? "Generating..." : "Generate Coupon"}
                </button>
                <button
                  onClick={() => {
                    setShowVerifyModal(true);
                    setVerifyCode("");
                    setVerifyResult(null);
                  }}
                  className="px-4 py-2 bg-[var(--component-bg)] text-[rgb(var(--primary-text-color))] rounded-md hover:opacity-80 transition-opacity whitespace-nowrap flex items-center"
                >
                  <svg
                    className="w-5 h-5 mr-1.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Verify Coupon
                </button>
              </div>
            </div>
          </div>

          {/* Table and Pagination */}
          <div className="">
            {displayCoupons.length > 0 ? (
              <>
                {isLoading ? (
                  <div className="text-2xl">
                    <p>Loading coupons...</p>
                  </div>
                ) : (
                  <>
                    <div className="min-w-max">
                      <table className="w-full min-w-[800px]">
                        <thead>
                          <tr className="text-left border-b border-[var(--primary-border-color)]">
                            <th className="p-3">
                              <label className="inline-flex items-center cursor-pointer p-[6px] -m-2">
                                <input
                                  type="checkbox"
                                  checked={
                                    selectedCoupons.size ===
                                    displayCoupons.length
                                  }
                                  onChange={toggleSelectAll}
                                  className="appearance-none w-4.5 h-4.5
                                  border-2 border-[var(--primary-border-color)]
                                  rounded-sm cursor-pointer
                                  checked:bg-[var(--primary-accent)]
                                  checked:border-[var(--primary-accent)]
                                  checked:bg-[url('/icon-checkmark.svg')]
                                  checked:bg-center
                                  checked:bg-no-repeat
                                  checked:bg-[length:13px_13px]
                                  hover:border-[var(--primary-border-hover)]"
                                />
                              </label>
                            </th>
                            <th className="py-3 px-4 text-[rgb(var(--text-secondary))] font-medium">
                              Code
                            </th>
                            <th className="py-3 px-4 text-[rgb(var(--text-secondary))] font-medium">
                              Discount
                            </th>
                            <th className="py-3 px-4 text-[rgb(var(--text-secondary))] font-medium">
                              Expires
                            </th>
                            <th className="py-3 px-4 text-[rgb(var(--text-secondary))] font-medium">
                              Status
                            </th>
                            <th
                              className="py-3 px-4 text-[rgb(var(--text-secondary))] font-medium cursor-pointer hover:text-[rgb(var(--primary-text-color))] flex items-center space-x-1"
                              onClick={toggleSort}
                            >
                              <span>Created At</span>
                              <svg
                                className={`w-4 h-4 transition-transform ${
                                  sortDirection === "desc" ? "" : "rotate-180"
                                }`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {displayCoupons.map((coupon) => (
                            <tr
                              key={coupon.id}
                              className={`border-b border-[var(--primary-border-color)] transition-colors ${
                                selectedCoupons.has(coupon.id)
                                  ? "bg-[var(--primary-accent)]/10"
                                  : "hover:bg-[var(--component-bg)]"
                              }`}
                            >
                              <td className="p-3">
                                <label className="inline-flex items-center cursor-pointer p-[6px] -m-2">
                                  <input
                                    type="checkbox"
                                    checked={selectedCoupons.has(coupon.id)}
                                    onChange={() =>
                                      toggleRowSelection(coupon.id)
                                    }
                                    className="appearance-none w-4.5 h-4.5
                                    border-2 border-[var(--primary-border-color)]
                                    rounded-sm cursor-pointer
                                    checked:bg-[var(--primary-accent)]
                                    checked:border-[var(--primary-accent)]
                                    checked:bg-[url('/icon-checkmark.svg')]
                                    checked:bg-center
                                    checked:bg-no-repeat
                                    checked:bg-[length:13px_13px]
                                    hover:border-[var(--primary-border-hover)]"
                                  />
                                </label>
                              </td>
                              <td className="py-3 px-4 text-[rgb(var(--primary-text-color))] font-medium">
                                {coupon.code}
                              </td>
                              <td className="py-3 px-4 text-[rgb(var(--primary-text-color))]">
                                {coupon.discountPercentage}%
                              </td>
                              <td className="py-3 px-4 text-[rgb(var(--primary-text-color))]">
                                {new Date(
                                  coupon.expiresAt
                                ).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={
                                    coupon.isUsed
                                      ? "px-2 py-1 text-xs rounded-full bg-[var(--component-bg)] text-[rgb(var(--primary-text-color))]"
                                      : new Date(coupon.expiresAt) < new Date()
                                      ? "px-2 py-1 text-xs rounded-full bg-[var(--danger-bg)] text-[var(--danger-text)]"
                                      : "px-2 py-1 text-xs rounded-full bg-[var(--success-bg)] text-[var(--success-text)]"
                                  }
                                >
                                  {coupon.isUsed
                                    ? "Used"
                                    : new Date(coupon.expiresAt) < new Date()
                                    ? "Expired"
                                    : "Active"}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-[rgb(var(--primary-text-color))]">
                                {new Date(coupon.createdAt).toLocaleString()}
                              </td>
                              <td className="py-3 px-4">
                                <div className="relative">
                                  <button
                                    onClick={() =>
                                      setOpenMenuId(
                                        openMenuId === coupon.id
                                          ? null
                                          : coupon.id
                                      )
                                    }
                                    className="text-gray-400 hover:text-white transition-colors"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-5 w-5 cursor-pointer"
                                      viewBox="0 0 20 20"
                                      fill="currentColor"
                                    >
                                      <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                    </svg>
                                  </button>

                                  {openMenuId === coupon.id && (
                                    <div className="absolute transform translate-x-[-178px] bottom-8 w-48 rounded-md shadow-lg bg-[var(--dropdown-bg)] border border-[var(--primary-border-color)] dropdown-menu z-10">
                                      <div>
                                        {!coupon.isUsed ? (
                                          <button
                                            onClick={() => {
                                              handleMarkAsUsed(coupon.id);
                                              setOpenMenuId(null);
                                            }}
                                            className="w-full text-left px-3 py-2 text-sm rounded-t-md cursor-pointer text-[rgb(var(--primary-text-color))] hover:bg-[var(--component-bg)] flex items-center"
                                          >
                                            <Image
                                              src="/used.svg"
                                              alt="Used Icon"
                                              width={16}
                                              height={16}
                                              className="mr-2"
                                            />
                                            Mark as Used
                                          </button>
                                        ) : (
                                          <button
                                            onClick={() => {
                                              handleMarkAsUnused(coupon.id);
                                              setOpenMenuId(null);
                                            }}
                                            className="w-full text-left px-3 py-2 text-sm rounded-t-md cursor-pointer text-[rgb(var(--primary-text-color))] hover:bg-[var(--component-bg)] flex items-center"
                                          >
                                            <Image
                                              src="/undo.svg"
                                              alt="Revert Icon"
                                              width={16}
                                              height={16}
                                              className="mr-2"
                                            />
                                            Mark as Unused
                                          </button>
                                        )}
                                        <button
                                          onClick={() => {
                                            handleDeleteCoupon(coupon.id);
                                            setOpenMenuId(null);
                                          }}
                                          className="w-full text-left px-3 py-2 text-sm rounded-b-md cursor-pointer text-[var(--danger-text)] hover:bg-[var(--component-bg)] flex items-center"
                                        >
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="w-4 h-4 mr-2"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                          >
                                            <path
                                              fillRule="evenodd"
                                              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                              clipRule="evenodd"
                                            />
                                          </svg>
                                          Delete
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Enhanced Pagination */}
                    <div className="mt-6 flex flex-wrap gap-4 justify-between items-center">
                      <div className="flex items-center space-x-2 text-sm text-[rgb(var(--text-secondary))]">
                        <span>Rows per page:</span>
                        <select
                          value={itemsPerPage}
                          onChange={(e) =>
                            handleItemsPerPageChange(Number(e.target.value))
                          }
                          className="bg-[var(--component-bg)] text-[rgb(var(--primary-text-color))] px-2 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--primary-accent)] border border-[var(--primary-border-color)]"
                        >
                          {[12, 24, 48].map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex justify-center items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handlePageChange(1)}
                            disabled={currentPage === 1 || isLoading}
                            className={`px-2 py-1 rounded-md border ${
                              currentPage === 1 || isLoading
                                ? "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-disabled))] cursor-not-allowed"
                                : "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] hover:border-[var(--primary-border-hover)]"
                            }`}
                          >
                            {"<<"}
                          </button>
                          <button
                            onClick={() =>
                              handlePageChange(Math.max(1, currentPage - 1))
                            }
                            disabled={currentPage === 1 || isLoading}
                            className={`px-2 py-1 rounded-md border ${
                              currentPage === 1 || isLoading
                                ? "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-disabled))] cursor-not-allowed"
                                : "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] hover:border-[var(--primary-border-hover)]"
                            }`}
                          >
                            {"<"}
                          </button>

                          <div className="flex items-center space-x-1">
                            <input
                              type="text"
                              value={tempPageInput}
                              onChange={(e) => setTempPageInput(e.target.value)}
                              onKeyDown={handlePageInputKeyPress}
                              onBlur={() =>
                                setTempPageInput(currentPage.toString())
                              }
                              className="w-12 px-2 py-1 bg-[var(--component-bg)] text-[rgb(var(--primary-text-color))] rounded-md text-center focus:outline-none focus:ring-2 focus:ring-[var(--primary-accent)] border border-[var(--primary-border-color)]"
                              placeholder={currentPage.toString()}
                            />
                            <span className="text-[rgb(var(--text-secondary))]">
                              of {totalPages}
                            </span>
                          </div>

                          <button
                            onClick={() =>
                              handlePageChange(
                                Math.min(totalPages, currentPage + 1)
                              )
                            }
                            disabled={currentPage === totalPages || isLoading}
                            className={`px-2 py-1 rounded-md border ${
                              currentPage === totalPages || isLoading
                                ? "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-disabled))] cursor-not-allowed"
                                : "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] hover:border-[var(--primary-border-hover)]"
                            }`}
                          >
                            {">"}
                          </button>
                          <button
                            onClick={() => handlePageChange(totalPages)}
                            disabled={currentPage === totalPages || isLoading}
                            className={`px-2 py-1 rounded-md border ${
                              currentPage === totalPages || isLoading
                                ? "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-disabled))] cursor-not-allowed"
                                : "bg-[var(--component-bg)] border-[var(--primary-border-color)] text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] hover:border-[var(--primary-border-hover)]"
                            }`}
                          >
                            {">>"}
                          </button>
                        </div>
                      </div>

                      <div className="text-sm text-[rgb(var(--text-secondary))]">
                        {`${(currentPage - 1) * itemsPerPage + 1}-${Math.min(
                          currentPage * itemsPerPage,
                          project?.coupons?.length
                        )} of ${project?.coupons?.length || 0}`}
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--component-bg)] border border-[var(--primary-border-color)] mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-[rgb(var(--text-secondary))]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-[rgb(var(--primary-text-color))] mb-2">
                  No Coupons Found
                </h3>
                <p className="text-[rgb(var(--text-secondary))] mb-4">
                  {searchQuery
                    ? "No coupons match your search criteria."
                    : "Start by generating your first coupon."}
                </p>
              </div>
            )}
          </div>

          {/* Verify Modal */}
          {showVerifyModal && (
            <div className="fixed inset-0 bg-[var(--overlay-bg)] flex items-center justify-center z-50">
              <div
                ref={modalRef}
                onClick={(e) => e.stopPropagation()}
                className="bg-[var(--modal-bg)] rounded-lg p-6 w-full max-w-md border border-[var(--primary-border-color)]"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-semibold text-[rgb(var(--primary-text-color))]">
                      Verify Coupon Code
                    </h3>
                    <div className="relative group">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] transition-colors"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <div className="absolute left-0 top-6 scale-0 transition-all rounded bg-[var(--dropdown-bg)] p-2 text-xs text-[rgb(var(--primary-text-color))] border border-[var(--primary-border-color)] group-hover:scale-100 w-48">
                        Valid coupons will be marked as used after verification
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowVerifyModal(false);
                      setVerifyCode("");
                      setVerifyResult(null);
                    }}
                    className="text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[rgb(var(--text-secondary))] mb-2">
                      Enter Coupon Code
                    </label>
                    <input
                      type="text"
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.trim())}
                      placeholder="Enter code to verify"
                      className="w-full bg-[var(--component-bg)] text-[rgb(var(--primary-text-color))] px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--primary-accent)] border border-[var(--primary-border-color)]"
                    />
                  </div>

                  {verifyResult && (
                    <div
                      className={`p-3 rounded-md ${
                        verifyResult.valid
                          ? "bg-[var(--success-bg)] text-[var(--success-text)]"
                          : "bg-[var(--danger-bg)] text-[var(--danger-text)]"
                      }`}
                    >
                      {verifyResult.message}
                    </div>
                  )}

                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setShowVerifyModal(false);
                        setVerifyCode("");
                        setVerifyResult(null);
                      }}
                      className="px-4 py-2 cursor-pointer text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleVerifyCoupon}
                      className="px-4 py-2 bg-[var(--primary-accent)] text-white rounded-md hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteModal && (
            <div className="fixed inset-0 bg-[var(--overlay-bg)] flex items-center justify-center z-50">
              <div className="bg-[var(--modal-bg)] rounded-lg p-6 w-full max-w-md border border-[var(--primary-border-color)] delete-modal-content">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-[rgb(var(--primary-text-color))]">
                    Delete {deleteTarget?.isBulk ? "Coupons" : "Coupon"}
                  </h3>
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setDeleteTarget(null);
                    }}
                    className="text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>

                <p className="text-[rgb(var(--primary-text-color))] mb-6">
                  {deleteTarget?.isBulk
                    ? `Are you sure you want to delete ${deleteTarget.ids.length} coupons? This action cannot be undone.`
                    : "Are you sure you want to delete this coupon? This action cannot be undone."}
                </p>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setDeleteTarget(null);
                    }}
                    className="px-4 py-2 text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--primary-text-color))] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteConfirm}
                    className="px-4 py-2 bg-[var(--danger-bg)] text-[var(--danger-text)] rounded-md hover:opacity-80 transition-opacity"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
