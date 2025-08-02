"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import UsersSkeleton from "@/app/components/skeletons/UsersSkeleton";
import toast from "react-hot-toast";
import * as Tooltip from "@radix-ui/react-tooltip";
import Link from "next/link";

export default function TeamManagementClient({ userId }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);

  useEffect(() => {
    fetchProject();
  }, []);

  const fetchProject = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/projects");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch project");
      }

      const data = await response.json();
      if (!data.projects || data.projects.length === 0) {
        throw new Error("No project found");
      }

      setProject(data.projects[0]); // Only use the first project
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Failed to fetch project");
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!project || !isOwner) return;

    try {
      setIsGeneratingLink(true);
      const response = await fetch("/api/projects/team/invite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id || project._id,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to generate invite link");
      }

      const baseUrl = window.location.origin;
      const fullUrl = `${baseUrl}/invite/${data.projectId}?token=${data.token}`;

      console.log(fullUrl);

      await navigator.clipboard.writeText(fullUrl);
      toast.success("Invite link copied to clipboard!");
      setShowInviteForm(false);
    } catch (err) {
      console.error("Invite error:", err);
      toast.error(err.message || "Failed to generate invite link");
    } finally {
      setIsGeneratingLink(false);
    }
  };

  const handleLeaveProject = async () => {
    if (!confirm("Are you sure you want to leave this project?")) return;

    try {
      const response = await fetch("/api/projects/team/leave", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id || project._id,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to leave project"
        );
      }

      toast.success("Successfully left the project");
      window.location.href = "/dashboard"; // Redirect to dashboard
    } catch (err) {
      console.error("Leave error:", err);
      toast.error(err.message || "Failed to leave project");
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!confirm("Are you sure you want to remove this team member?")) return;

    try {
      const response = await fetch("/api/projects/team/remove", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id || project._id,
          memberId,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to remove team member"
        );
      }

      toast.success("Team member removed successfully");
      fetchProject(); // Refresh the data
    } catch (err) {
      console.error("Remove error:", err);
      toast.error(err.message || "Failed to remove team member");
    }
  };

  if (loading) {
    return <UsersSkeleton />;
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-800 bg-red-950 p-4 text-red-300">
        <div className="flex items-center space-x-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <span>{error}</span>
        </div>
        <button
          onClick={fetchProject}
          className="mt-4 text-sm text-red-400 hover:text-red-300 flex items-center space-x-1"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
              clipRule="evenodd"
            />
          </svg>
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="rounded-full bg-yellow-500/10 p-3 mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-yellow-500"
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
        <h3 className="text-lg font-medium text-white mb-2">
          No Project Found
        </h3>
        <p className="text-gray-400 text-center mb-6 max-w-md">
          You need to create a project first before you can manage team members.
          Head over to the onboarding page to get started.
        </p>
        <Link
          href="/onboarding"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 mr-2"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
              clipRule="evenodd"
            />
          </svg>
          Create Your First Project
        </Link>
      </div>
    );
  }

  const isOwner = project.members.some(
    (m) => m.user._id.toString() === userId && m.role === "owner"
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Team Management
        </h1>
        <p className="text-gray-400">
          Manage your team members and send invitations to collaborate.
        </p>
      </div>

      {/* Team Members Container */}
      <div className="bg-[#1A1A1B] rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-white">Team Members</h2>
            <p className="text-sm text-gray-400 mt-1">
              {project?.members?.length || 0} members in total
            </p>
          </div>

          <div className="flex items-center space-x-2">
            {!isOwner && (
              <button
                onClick={handleLeaveProject}
                className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600 transition-colors flex items-center space-x-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>Leave Project</span>
              </button>
            )}
            <Tooltip.Provider>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <div>
                    <button
                      onClick={() => isOwner && setShowInviteForm(true)}
                      className={`rounded-lg px-4 py-2 text-white transition-colors flex items-center space-x-2 ${
                        isOwner
                          ? "bg-emerald-500 hover:bg-emerald-600"
                          : "bg-gray-700 cursor-not-allowed"
                      }`}
                      disabled={!isOwner}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                      </svg>
                      <span>Invite Team Member</span>
                    </button>
                  </div>
                </Tooltip.Trigger>
                {!isOwner && (
                  <Tooltip.Portal>
                    <Tooltip.Content
                      className="rounded-lg bg-gray-900 px-3 py-2 text-sm text-white shadow-lg"
                      sideOffset={5}
                    >
                      Only project owners can invite team members
                      <Tooltip.Arrow className="fill-gray-900" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                )}
              </Tooltip.Root>
            </Tooltip.Provider>
          </div>
        </div>

        <div className="divide-y divide-gray-700">
          {project?.members?.map((member) => (
            <div
              key={member._id}
              className="flex items-center justify-between py-4"
            >
              <div className="flex items-center space-x-4">
                {member.user.image ? (
                  <Image
                    src={member.user.image}
                    alt={member.user.name}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center">
                    <span className="text-white text-lg font-medium">
                      {member.user.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-white">
                      {member.user.name}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        member.role === "owner"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-blue-500/10 text-blue-500"
                      }`}
                    >
                      {member.role}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400">
                    {member.user.email}
                  </div>
                </div>
              </div>
              {isOwner && member.role !== "owner" && (
                <button
                  onClick={() => handleRemoveMember(member.user._id)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Invite Form */}
      {showInviteForm && isOwner && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-6">
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <h3 className="text-lg font-medium text-white mb-2">
                Generate Invite Link
              </h3>
              <p className="text-sm text-gray-400">
                Create a secure invite link to share with your team members. The
                link will expire in 7 days.
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={isGeneratingLink}
                className={`rounded-lg px-4 py-2 text-white transition-colors flex items-center space-x-2 ${
                  isGeneratingLink
                    ? "bg-emerald-600 cursor-not-allowed"
                    : "bg-emerald-500 hover:bg-emerald-600"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                  <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                </svg>
                <span>
                  {isGeneratingLink ? "Generating..." : "Generate Link"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowInviteForm(false)}
                className="rounded-lg border border-gray-600 px-4 py-2 text-gray-300 hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
