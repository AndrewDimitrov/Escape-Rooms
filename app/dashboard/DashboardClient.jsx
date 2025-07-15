"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ButtonLogout from "@/components/ButtonLogout";
import ButtonPortal from "@/components/ButtonPortal";
import StatCard from "./components/StatCard";
import StatBox from "./components/StatBox";
import Sidebar from "@/components/Sidebar";

export default function DashboardClient({ user, initialData }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [project, setProject] = useState(initialData.project);
  const [stats, setStats] = useState(initialData.stats);
  const [isLoading, setIsLoading] = useState(false);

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

  // Set up SSE connection for real-time updates
  useEffect(() => {
    if (!project?.embedToken) return;

    let eventSource;
    let retryCount = 0;
    const maxRetries = 3;

    const connectSSE = () => {
      eventSource = new EventSource(
        `/api/projects/activity/${project.embedToken}`
      );

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.type === "connected") {
          console.log("SSE Connected:", data.projectId);
        } else if (data.type === "activity") {
          fetchStats(); // Refresh stats when new activity is detected
        }
      };

      eventSource.onerror = (error) => {
        console.error("SSE Error:", error);
        eventSource.close();

        // Attempt to reconnect if we haven't exceeded max retries
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(connectSSE, 1000 * retryCount); // Exponential backoff
        }
      };
    };

    connectSSE();

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [project?.embedToken]);

  // Initial stats fetch
  useEffect(() => {
    fetchStats();
  }, [project?._id]);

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
              {["overview", "settings", "coupons", "statistics"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={
                    activeTab === tab
                      ? "py-4 px-1 text-sm font-medium text-blue-500 border-b-2 border-blue-500"
                      : "py-4 px-1 text-sm font-medium text-gray-400 hover:text-white"
                  }
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          {activeTab === "overview" && (
            <div className="space-y-8">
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
            </div>
          )}

          {activeTab === "settings" && (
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

          {activeTab === "coupons" && (
            <div className="bg-[#1A1A1B] rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-6">Coupons</h2>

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
            </div>
          )}

          {activeTab === "statistics" && (
            <div className="space-y-6">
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
        </main>
      </div>
    </div>
  );
}
