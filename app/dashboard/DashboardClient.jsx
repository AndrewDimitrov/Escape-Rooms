"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ButtonLogout from "@/components/ButtonLogout";
import ButtonPortal from "@/components/ButtonPortal";
import StatCard from "./components/StatCard";
import StatBox from "./components/StatBox";
import Sidebar from "@/components/Sidebar";

export default function DashboardClient({ user, initialData }) {
  const [activeTab, setActiveTab] = useState("Statistics");
  const [stats, setStats] = useState(initialData.stats);
  const [isLoading, setIsLoading] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);

  const project = initialData.project;

  const isOnboardingComplete =
    project?.setupVerified && project?.teamMembersCompleted;

  const fetchStats = async () => {
    if (isLoading || !project?._id) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/projects/${project._id}/statistics`);
      if (response.ok) {
        const newStats = await response.json();
        setStats(newStats);
      }
    } catch (error) {
      console.error("Error fetching statistics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial stats fetch
  useEffect(() => {
    fetchStats();
  }, [project?._id]);

  const handleVerifyCoupon = async () => {
    try {
      const coupon = project.coupons.find(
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
    } catch (error) {
      console.error("Error verifying coupon:", error);
      setVerifyResult({ valid: false, message: "Error verifying coupon" });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0A0A0B]">
      <Sidebar />
      <div className="flex-1">
        {/* Header */}
        <header className="bg-[#1A1A1B] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <div className="flex items-center space-x-4">
              <Link
                href="/onboarding"
                className="text-sm px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              >
                Onboarding
              </Link>
              <ButtonPortal />
              <ButtonLogout />
            </div>
          </div>
        </header>

        {/* Tabs */}
        <div className="border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {["Statistics", "Settings", "Coupons"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={
                    activeTab === tab
                      ? "py-4 px-1 text-sm font-medium text-blue-500 border-b-2 border-blue-500"
                      : "py-4 px-1 text-sm font-medium text-gray-400 hover:text-white"
                  }
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Onboarding Warning */}
        {!isOnboardingComplete && (
          <div className="bg-red-500/10 border-b border-red-500/20">
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
              <p className="text-red-500 text-sm">
                Please complete the onboarding process to access all features
              </p>
              <Link
                href="/onboarding"
                className="text-sm px-3 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                Complete Onboarding
              </Link>
            </div>
          </div>
        )}

        {/* Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          {activeTab === "Statistics" && (
            <div className="space-y-8">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                  title="Total Views"
                  value={stats.totalViews}
                  change="+12%"
                />
                <StatCard
                  title="Conversion Rate"
                  value={stats.conversionRate + "%"}
                  change="+2.4%"
                />
                <StatCard
                  title="Coupons Used"
                  value={stats.totalCouponsUsed}
                  change="+5%"
                />
              </div>

              {/* Overall Statistics */}
              <div className="bg-[#1A1A1B] rounded-lg p-6">
                <h2 className="text-xl font-semibold text-white mb-6">
                  Overall Statistics
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatBox title="Total Views" value={stats.totalViews} />
                  <StatBox
                    title="Total Completions"
                    value={stats.totalCompletions}
                  />
                  <StatBox
                    title="Coupons Issued"
                    value={stats.totalCouponsIssued}
                  />
                  <StatBox
                    title="Coupons Used"
                    value={stats.totalCouponsUsed}
                  />
                  <StatBox
                    title="Avg. Time Spent"
                    value={stats.averageTimeSpent + "s"}
                  />
                  <StatBox
                    title="Conversion Rate"
                    value={stats.conversionRate + "%"}
                  />
                </div>
              </div>

              {/* Daily Statistics */}
              <div className="bg-[#1A1A1B] rounded-lg p-6">
                <h2 className="text-xl font-semibold text-white mb-6">
                  Daily Statistics
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="text-left text-gray-400">
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Views</th>
                        <th className="py-3 px-4">Completions</th>
                        <th className="py-3 px-4">Coupons Issued</th>
                        <th className="py-3 px-4">Coupons Used</th>
                        <th className="py-3 px-4">Bounce Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.dailyStats.map((stat, index) => (
                        <tr key={index} className="border-t border-white/10">
                          <td className="py-3 px-4 text-white">
                            {new Date(stat.date).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-white">{stat.views}</td>
                          <td className="py-3 px-4 text-white">
                            {stat.completions}
                          </td>
                          <td className="py-3 px-4 text-white">
                            {stat.couponsIssued}
                          </td>
                          <td className="py-3 px-4 text-white">
                            {stat.couponsUsed}
                          </td>
                          <td className="py-3 px-4 text-white">
                            {stat.bounceRate}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Settings" && (
            <div className="bg-[#1A1A1B] rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-6">
                Project Settings
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Website URL
                  </label>
                  <input
                    type="text"
                    value={project.websiteUrl}
                    readOnly
                    className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Popup Timing (seconds)
                  </label>
                  <input
                    type="number"
                    value={project.settings.popupTiming}
                    readOnly
                    className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Exit Intent
                  </label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={project.settings.exitIntentEnabled}
                      readOnly
                      className="h-4 w-4 text-blue-500"
                    />
                    <span className="ml-2 text-white">
                      Enable exit intent detection
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Coupons" && (
            <div className="bg-[#1A1A1B] rounded-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-white">Coupons</h2>
                <button
                  onClick={() => {
                    setShowVerifyModal(true);
                    setVerifyCode("");
                    setVerifyResult(null);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                >
                  Verify Coupon
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="text-left text-gray-400">
                      <th className="py-3 px-4">Code</th>
                      <th className="py-3 px-4">Discount</th>
                      <th className="py-3 px-4">Expires</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {project.coupons.map((coupon, index) => (
                      <tr key={index} className="border-t border-white/10">
                        <td className="py-3 px-4 text-white">{coupon.code}</td>
                        <td className="py-3 px-4 text-white">
                          {coupon.discountPercentage}%
                        </td>
                        <td className="py-3 px-4 text-white">
                          {new Date(coupon.expiresAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={
                              coupon.isUsed
                                ? "px-2 py-1 text-xs rounded-full bg-gray-500 text-white"
                                : "px-2 py-1 text-xs rounded-full bg-green-500/10 text-green-500"
                            }
                          >
                            {coupon.isUsed ? "Used" : "Active"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Verify Modal */}
              {showVerifyModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                  <div className="bg-[#1A1A1B] rounded-lg p-6 w-full max-w-md">
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Verify Coupon Code
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Enter Coupon Code
                        </label>
                        <input
                          type="text"
                          value={verifyCode}
                          onChange={(e) => setVerifyCode(e.target.value.trim())}
                          placeholder="Enter code to verify"
                          className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {verifyResult && (
                        <div
                          className={`p-3 rounded-md ${
                            verifyResult.valid
                              ? "bg-green-500/10 text-green-500"
                              : "bg-red-500/10 text-red-500"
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
                          className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                        >
                          Close
                        </button>
                        <button
                          onClick={handleVerifyCoupon}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
