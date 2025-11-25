"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import UsersSkeleton from "@/app/components/skeletons/UsersSkeleton";
import { toast } from "@/lib/toast";
import * as Tooltip from "@radix-ui/react-tooltip";

export default function TeamManagementClient({ userId }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const hasShownToast = useRef(false);

  useEffect(() => {
    fetchProject();
  }, []);

  useEffect(() => {
    if (project && !project.setupVerified && !hasShownToast.current) {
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
  }, [project]);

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

      setProject(data.projects[0]);
    } catch (err) {
      setError(err.message);
      toast("error", "Failed to fetch project.", {
        title: "Fetch Error",
        duration: 7000,
      });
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

      await navigator.clipboard.writeText(fullUrl);
      toast("success", "Invite link copied to clipboard!", {
        title: "Copied",
        duration: 4000,
      });
      setShowInviteForm(false);
    } catch (err) {
      console.error("Invite error:", err);
      toast("error", "Failed to generate invite link.", {
        title: "Generation Failed",
        duration: 7000,
      });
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

      toast("success", "Successfully left the project.", {
        title: "Success",
        duration: 5000,
      });
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Leave error:", err);
      toast("error", "Failed to leave the project.", {
        title: "Leave Failed",
        duration: 7000,
      });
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

      toast("success", "Team member removed successfully.", {
        title: "Member Removed",
        duration: 5000,
      });
      fetchProject();
    } catch (err) {
      console.error("Remove error:", err);
      toast("error", "Failed to remove team member.", {
        title: "Removal Failed",
        duration: 7000,
      });
    }
  };

  if (loading) {
    return <UsersSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--primary-bg)] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-xl border border-[var(--danger-text)] bg-[var(--danger-bg)] p-6">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-[var(--danger-text)]"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-medium text-[var(--danger-text)]">
                  Error Loading Team
                </h3>
                <p className="text-sm text-[var(--danger-text)] mt-1 opacity-80">
                  {error}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <button
                onClick={fetchProject}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-[var(--danger-text)] text-[var(--contrast-color)] rounded-lg hover:opacity-90 transition-opacity"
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
          </div>
        </div>
      </div>
    );
  }

  const isOwner = project.members.some(
    (m) => m.user._id.toString() === userId && m.role === "owner"
  );

  return (
    <div className="zoom">
      <header className="bg-[var(--header-bg)] border-b border-[var(--primary-border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[var(--contrast-color)]">
            Team Management
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-[400px]:w-[calc(100vw-3rem)]  max-w-7xl mx-auto px-4 py-8 min-w-0">
        <div className="bg-[var(--secondary-bg)] border border-[var(--primary-border-color)] rounded-lg p-6 max-md:p-2 transition-all overflow-hidden min-w-0">
          {/* Team Overview */}
          <div className="p-8 max-md:p-3 max-sm:px-0 py-3 border-b border-[var(--primary-border-color)] bg-gradient-to-r from-[var(--components-main-bg)] to-transparent">
            <div className="flex items-center justify-between mb-6 min-w-0">
              <div className="flex items-center space-x-4 min-w-0 flex-1">
                <div className="bg-emerald-500/10 p-3 rounded-xl flex-shrink-0 max-[380px]:hidden">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8 text-emerald-500"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                  </svg>
                </div>
                <div className="max-sm:hidden min-w-0 flex-1 max-[380px]:flex-0">
                  <h2 className="text-2xl font-bold text-[var(--text-primary)] truncate">
                    Team Members
                  </h2>
                  <p className="text-[var(--components-main-color)] mt-1">
                    {project?.members?.length || 0} active members
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 max-[380px]:w-full">
                {!isOwner && (
                  <button
                    onClick={handleLeaveProject}
                    className="inline-flex items-center space-x-2 px-4 py-2.5 bg-[var(--danger-bg)] border border-[var(--danger-text)] text-[var(--danger-text)] rounded-lg hover:bg-[var(--danger-text)] hover:text-[var(--contrast-color)] transition-all duration-200 font-medium cursor-pointer"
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
                      <div className="max-[380px]:w-full">
                        <button
                          onClick={() => isOwner && setShowInviteForm(true)}
                          className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 cursor-pointer max-[380px]:w-full max-[380px]:justify-center ${
                            isOwner
                              ? "bg-emerald-500 text-[var(--contrast-color)] shadow-md hover:shadow-xl"
                              : "bg-[var(--hover-bg)] text-[var(--secondary-text)] cursor-not-allowed"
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
                          <span>Invite Member</span>
                        </button>
                      </div>
                    </Tooltip.Trigger>
                    {!isOwner && (
                      <Tooltip.Portal>
                        <Tooltip.Content
                          className="rounded-lg bg-[var(--component-bg)] border border-[var(--primary-border-color)] px-3 py-2 text-sm text-[var(--contrast-color)] shadow-xl"
                          sideOffset={5}
                        >
                          Only project owners can invite team members
                          <Tooltip.Arrow className="fill-[var(--component-bg)]" />
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    )}
                  </Tooltip.Root>
                </Tooltip.Provider>
              </div>
            </div>
          </div>

          {/* Members List */}
          <div className="p-8 max-md:p-3 max-sm:px-0 py-3">
            <div className="space-y-4">
              {project?.members?.map((member, index) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between p-6 bg-[var(--components-main-bg)] border border-[var(--primary-border-color)] rounded-xl hover:shadow-md transition-shadow duration-200 overflow-x-auto"
                >
                  <div className="flex items-center space-x-4 flex-shrink-0">
                    <div className="relative">
                      {member.user.image ? (
                        <Image
                          src={member.user.image}
                          alt={member.user.name}
                          width={56}
                          height={56}
                          className="rounded-full ring-2 ring-emerald-500/20"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center ring-2 ring-emerald-500/20">
                          <span className="text-[var(--contrast-color)] text-xl font-semibold">
                            {member.user.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      {member.role === "owner" && (
                        <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-1 max-sm:hidden">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 text-[var(--contrast-color)]"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="whitespace-nowrap">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className="font-semibold text-lg text-[var(--text-primary)]">
                          {member.user.name}
                        </h3>
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            member.role === "owner"
                              ? "bg-yellow-500/10 text-yellow-600 border border-yellow-500/20"
                              : "bg-blue-500/10 text-blue-600 border border-blue-500/20"
                          }`}
                        >
                          {member.role}
                        </span>
                      </div>
                      <p className="text-[var(--components-main-color)] text-sm">
                        {member.user.email}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-[var(--components-main-color)]">
                        <span>Joined {new Date().toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Active</span>
                      </div>
                    </div>
                  </div>
                  {isOwner && member.role !== "owner" && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleRemoveMember(member.user._id)}
                        className="p-2 text-[var(--components-main-color)] hover:text-[var(--danger-text)] hover:bg-[var(--danger-bg)] rounded-lg transition-all duration-200 cursor-pointer"
                        title="Remove member"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path d="M11 6c0 1.6569-1.3431 3-3 3s-3-1.3431-3-3 1.3431-3 3-3 3 1.3431 3 3z" />
                          <path d="M14 17c0-3.3137-2.6863-6-6-6s-6 2.6863-6 6h12z" />
                          <path d="M13 8c0 .5523.4477 1 1 1h4c.5523 0 1-.4477 1-1s-.4477-1-1-1h-4c-.5523 0-1 .4477-1 1z" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Empty State */}
            {(!project?.members || project.members.length === 0) && (
              <div className="text-center py-12">
                <div className="bg-[var(--hover-bg)] rounded-full p-4 w-16 h-16 mx-auto mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8 text-[var(--secondary-text)] mx-auto"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">
                  No team members yet
                </h3>
                <p className="text-[var(--secondary-text)]">
                  Start by inviting team members to collaborate on this project.
                </p>
              </div>
            )}
          </div>

          {/* Invite Form */}
          {showInviteForm && isOwner && (
            <div className="border-t border-[var(--primary-border-color)] p-8 max-md:p-3 max-sm:px-2 py-3 bg-[var(--components-main-bg)]">
              <form onSubmit={handleInvite} className="max-w-2xl">
                <div className="mb-6">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="bg-emerald-500/10 p-2 rounded-lg">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-emerald-500"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                      Generate Invite Link
                    </h3>
                  </div>
                  <p className="text-[var(--secondary-text)] leading-relaxed">
                    Create a secure invite link to share with your team members.
                    The link will expire in 7 days for security.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={isGeneratingLink}
                    className={`inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 cursor-pointer ${
                      isGeneratingLink
                        ? "bg-emerald-600 cursor-not-allowed opacity-90"
                        : "bg-emerald-500 shadow-md hover:shadow-xl"
                    } text-[var(--contrast-color)]`}
                  >
                    {isGeneratingLink ? (
                      <svg
                        className="animate-spin h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    )}
                    <span>
                      {isGeneratingLink ? "Generating..." : "Generate Link"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowInviteForm(false)}
                    className="inline-flex items-center justify-center px-6 py-3 border border-[var(--primary-border-color)] bg-[var(--secondary-bg)] text-[var(--text-primary)] rounded-lg hover:bg-[var(--hover-bg)] transition-all duration-200 font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
