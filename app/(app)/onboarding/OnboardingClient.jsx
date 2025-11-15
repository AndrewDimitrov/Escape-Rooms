"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import OnboardingSkeleton from "@/app/components/skeletons/OnboardingSkeleton";
import { RefreshCw, Save } from "lucide-react";

export default function OnboardingClient({ user }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [embedScript, setEmbedScript] = useState("");
  const [embedToken, setEmbedToken] = useState("");
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [showPulse, setShowPulse] = useState(false);
  const [lastVerifyClick, setLastVerifyClick] = useState(0);

  const [teamMembers, setTeamMembers] = useState([]);
  const [inviteLink, setInviteLink] = useState("");
  const [verifyingInvite, setVerifyingInvite] = useState(false);
  const [projectId, setProjectId] = useState(null);
  const [hasExistingProject, setHasExistingProject] = useState(false);

  // Initialize steps and form data based on project status
  useEffect(() => {
    const initializeData = async () => {
      try {
        const response = await fetch("/api/projects/status");
        if (response.ok) {
          const data = await response.json();
          const project = data.project;

          // If user has completed onboarding and we have a project, set edit mode
          if (project) {
            setProjectId(project._id || project.id);
            setHasExistingProject(true);
          }

          setSteps({
            preferences: {
              completed: project?.setupVerified || false,
            },
            team: {
              completed: project?.teamMembersCompleted || false,
              open:
                (project?.setupVerified && !project?.teamMembersCompleted) ||
                hasExistingProject,
            },
          });

          if (project) {
            setFormData({
              websiteUrl: project.websiteUrl || "",
              exitIntentEnabled: project.settings?.exitIntentEnabled ?? true,
              timeSpentEnabled: project.settings?.timeSpentEnabled ?? false,
              timeSpentSeconds: project.settings?.timeSpentSeconds ?? 300,
              excludedReferrers:
                project.settings?.excludedReferrers?.length > 0
                  ? project.settings.excludedReferrers
                  : [""],
              excludedReferrersMode:
                project.settings?.excludedReferrersMode ?? "exclude",
              discountType: project.settings?.discountType ?? "fixed",
              discountValue: project.settings?.discountValue ?? 5,
              couponExpiryDays: project.settings?.couponExpiryDays ?? 1,
              couponCode: project.settings?.couponCode ?? "",
            });

            // Set verification status and embed token
            setIsVerified(project.setupVerified || false);
            if (project.embedToken) {
              setEmbedToken(project.embedToken);
              const baseUrl = window.location.origin;
              setEmbedScript(
                `<script src="${baseUrl}/api/embed/${project.embedToken}" defer></script>`
              );
            }

            // Initialize team members
            setTeamMembers(project.members || []);

            // Set invite link if exists
            const activeToken = project.inviteTokens?.[0];
            if (activeToken) {
              const baseUrl = window.location.origin;
              setInviteLink(
                `${baseUrl}/invite/${project._id}?token=${activeToken.token}`
              );
            }
          }
        }
      } catch (error) {
        console.error("Error fetching project status:", error);
        toast("error", "Failed to load project data.", {
          title: "Error",
          duration: 7000,
        });
      } finally {
        setIsLoading(false);
      }
    };

    initializeData();
  }, [user.onboardingCompleted]); // Updated dependencies

  const [steps, setSteps] = useState({
    preferences: { completed: false },
    team: { completed: false, open: false },
  });

  const [formData, setFormData] = useState({
    websiteUrl: "",
    exitIntentEnabled: true,
    timeSpentEnabled: false,
    timeSpentSeconds: 300,
    excludedReferrers: [""],
    excludedReferrersMode: "exclude",
    discountType: "fixed",
    discountValue: 5,
    couponExpiryDays: 1,
    couponCode: "",
  });

  // Manual refresh function with cooldown
  const handleRefreshVerification = useCallback(async () => {
    const now = Date.now();
    const timeSinceLastClick = now - lastVerifyClick;

    if (timeSinceLastClick < 5000) {
      toast(
        "warning",
        `Please wait ${Math.ceil(
          (5000 - timeSinceLastClick) / 1000
        )} more seconds before trying again.`,
        {
          title: "Too Soon",
          duration: 5000,
        }
      );
      return;
    }

    if (!embedToken) {
      toast(
        "error",
        "No embed token found. Please save your preferences first.",
        {
          title: "Error",
          duration: 5000,
        }
      );
      return;
    }

    try {
      setLastVerifyClick(now);
      setCheckingVerification(true);

      const response = await fetch(`/api/projects/activity/${embedToken}`);
      if (!response.ok) {
        throw new Error("Verification failed");
      }

      const data = await response.json();
      if (data.verified) {
        setIsVerified(true);
        setCheckingVerification(false);

        setSteps((prev) => ({
          preferences: {
            ...prev.preferences,
            completed: true,
            open: false,
          },
          team: {
            ...prev.team,
            completed: false,
            open: true,
          },
        }));

        setHasExistingProject(true);

        toast("success", "Website setup verified successfully.", {
          title: "Verification Successful",
          duration: 5000,
        });
      } else {
        toast(
          "error",
          "Script not detected. Please make sure it's properly installed.",
          {
            title: "Verification Failed",
            duration: 5000,
          }
        );
      }
    } catch (error) {
      console.error("Verification error:", error);
      toast("error", "Failed to verify script installation.", {
        title: "Verification Error",
        duration: 5000,
      });
    } finally {
      setCheckingVerification(false);
    }
  }, [embedToken, lastVerifyClick]);

  // Handle verification event from embed script
  useEffect(() => {
    if (!embedToken || isVerified) return; // Don't set up listener if already verified

    const handleVerification = async (event) => {
      if (event.detail.token === embedToken) {
        setIsVerified(true);
        setCheckingVerification(false);
        setSteps((prev) => ({
          ...prev,
          preferences: {
            ...prev.preferences,
            completed: true,
            open: false,
          },
          team: { ...prev.team, open: true },
        }));
        toast("success", "Website setup verified successfully.", {
          title: "Verification Successful",
          duration: 5000,
        });
      }
    };

    document.addEventListener("escapeRoomVerified", handleVerification);

    return () => {
      document.removeEventListener("escapeRoomVerified", handleVerification);
    };
  }, [embedToken, isVerified]);

  const completeStep = async (step) => {
    try {
      switch (step) {
        case "team":
          const response = await fetch("/api/projects/team", {
            method: "POST",
          });

          if (!response.ok) {
            throw new Error("Failed to update team members status");
          }

          setSteps((prev) => ({
            ...prev,
            team: { ...prev.team, completed: true, open: false },
          }));
          break;
      }

      // For NEW projects, check if onboarding is complete
      const updatedSteps = {
        ...steps,
        [step]: { ...steps[step], completed: true, open: false },
      };

      const allCompleted = Object.values(updatedSteps).every(
        (s) => s.completed
      );

      if (allCompleted) {
        try {
          const response = await fetch("/api/user/onboarding", {
            method: "POST",
          });

          if (response.ok) {
            toast("success", "Setup completed successfully.", {
              title: "Setup Complete",
              duration: 5000,
            });
            setTimeout(() => router.replace("/dashboard"), 1000);
          }
        } catch (error) {
          console.error("Error completing onboarding:", error);
          toast("error", "Failed to complete setup. Please try again.", {
            title: "Setup Failed",
            duration: 7000,
          });
        }
      }
    } catch (error) {
      console.error("Error completing step:", error);
      toast("error", "Failed to complete step. Please try again.", {
        title: "Step Failed",
        duration: 7000,
      });
    }
  };

  const validateUrl = (url) => {
    let cleanUrl = url.replace(/^(https?:\/\/)/, "");
    if (
      cleanUrl.startsWith("localhost") ||
      cleanUrl.startsWith("127.0.0.1") ||
      /^(\d{1,3}\.){3}\d{1,3}/.test(cleanUrl)
    ) {
      return true;
    }
    try {
      new URL("https://" + cleanUrl);
      return true;
    } catch (e) {
      return false;
    }
  };

  const formatUrl = (url) => {
    if (!url) return url;
    let cleanUrl = url.replace(/^(https?:\/\/)/, "");
    if (
      cleanUrl.startsWith("localhost") ||
      cleanUrl.startsWith("127.0.0.1") ||
      /^(\d{1,3}\.){3}\d{1,3}/.test(cleanUrl)
    ) {
      return `http://${cleanUrl}`;
    }
    return `https://${cleanUrl}`;
  };

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!validateUrl(formData.websiteUrl)) {
        throw new Error(
          "Please enter a valid URL (domain, localhost, or IP address)"
        );
      }

      if (!formData.couponCode || formData.couponCode.trim() === "") {
        throw new Error("Please enter a coupon code");
      }

      if (!/^\S+$/.test(formData.couponCode)) {
        throw new Error("Coupon code cannot contain spaces");
      }

      // Build settings object conditionally
      const settings = {
        exitIntentEnabled: formData.exitIntentEnabled,
        timeSpentEnabled: formData.timeSpentEnabled,
        discountType: formData.discountType,
        discountValue: parseInt(formData.discountValue),
        couponExpiryDays: parseInt(formData.couponExpiryDays),
        couponCode: formData.couponCode.trim(),
        excludedReferrers: formData.excludedReferrers
          .map((r) => r.trim())
          .filter((r) => r.length > 0),
        excludedReferrersMode: formData.excludedReferrersMode,
      };

      // Only include timeSpentSeconds if time-based trigger is enabled
      if (formData.timeSpentEnabled && formData.timeSpentSeconds) {
        settings.timeSpentSeconds = parseInt(formData.timeSpentSeconds);
      }

      const formattedData = {
        websiteUrl: formatUrl(formData.websiteUrl),
        settings,
      };

      if (hasExistingProject && projectId) {
        // Update existing project
        const projectResponse = await fetch(`/api/projects/${projectId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formattedData),
        });

        if (!projectResponse.ok) {
          const error = await projectResponse.json();
          throw new Error(error.error || "Failed to update project");
        }

        const projectResponseData = await projectResponse.json();

        // Update embed script if token exists
        const project = projectResponseData.project;
        if (project.embedToken) {
          const baseUrl = window.location.origin;
          setEmbedScript(
            `<script src="${baseUrl}/api/embed/${project.embedToken}" defer></script>`
          );
          setEmbedToken(project.embedToken);
        }
      } else {
        // Create new project
        const projectResponse = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formattedData),
        });

        if (!projectResponse.ok) {
          const error = await projectResponse.json();
          throw new Error(error.error || "Failed to create project");
        }

        const projectResponseData = await projectResponse.json();

        // Extract the actual project data from the response
        const project = projectResponseData.project;
        const currentProjectId = project._id || project.id;

        // Create initial statistics only for new projects
        const statsResponse = await fetch(
          `/api/projects/${currentProjectId}/statistics`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              discountType: formattedData.settings.discountType,
              discountValue: formattedData.settings.discountValue,
              couponExpiryDays: formattedData.settings.couponExpiryDays,
            }),
          }
        );

        if (!statsResponse.ok) {
          const statsError = await statsResponse.json();
          console.error("Statistics error:", statsError);
          throw new Error(
            statsError.error || "Failed to initialize statistics"
          );
        }

        // Generate embed script for new projects
        const embedResponse = await fetch("/api/embed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ websiteUrl: formattedData.websiteUrl }),
        });

        if (!embedResponse.ok) {
          const embedError = await embedResponse.json();
          console.error("Embed error:", embedError);
          throw new Error(
            embedError.error || "Failed to generate embed script"
          );
        }

        const embedData = await embedResponse.json();
        const baseUrl = window.location.origin;
        const embedScriptTag = `<script src="${baseUrl}/api/embed/${embedData.token}" defer></script>`;
        setEmbedScript(embedScriptTag);
        setEmbedToken(embedData.token);
        setShowPulse(true);
      }

      toast(
        "success",
        `Project ${hasExistingProject ? "updated" : "created"} successfully.`,
        {
          title: hasExistingProject ? "Project Updated" : "Preferences Saved",
          duration: 5000,
        }
      );
    } catch (error) {
      console.error(
        `Error ${hasExistingProject ? "updating" : "saving"} preferences:`,
        error
      );
      toast(
        "error",
        error.message || "Something went wrong. Please try again.",
        {
          title: "Error",
          duration: 7000,
        }
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = (step) => {
    completeStep(step);
  };

  const generateInviteLink = async () => {
    try {
      const response = await fetch("/api/projects/team/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}), // Send empty object to maintain JSON content-type
      });

      if (!response.ok) {
        throw new Error("Failed to generate invite link");
      }

      const data = await response.json();
      const baseUrl = window.location.origin;
      const newInviteLink = `${baseUrl}/invite/${data.projectId}?token=${data.token}`;
      setInviteLink(newInviteLink);

      // Copy to clipboard
      await navigator.clipboard.writeText(newInviteLink);
      toast("success", "Invite link copied to clipboard!", {
        title: "Copied",
        duration: 5000,
      });
    } catch (error) {
      console.error("Error generating invite:", error);
      toast("error", "Failed to generate invite link.", {
        title: "Generation Failed",
        duration: 7000,
      });
    }
  };

  const checkInviteStatus = async () => {
    try {
      setVerifyingInvite(true);
      const response = await fetch("/api/projects/status");

      if (response.ok) {
        const data = await response.json();
        if (data.project?.members) {
          const newMembers = data.project.members;
          setTeamMembers(newMembers);

          // Check if we have more members than before
          if (newMembers.length > teamMembers.length) {
            toast("success", "New team member has joined successfully.", {
              title: "Team Updated",
              duration: 5000,
            });
            setInviteLink("");
            return true;
          }
        }
      }
      toast("info", "No new members have joined yet.", {
        title: "No New Members",
        duration: 7000,
      });
      return false;
    } catch (error) {
      console.error("Error checking invite status:", error);
      return false;
    } finally {
      setVerifyingInvite(false);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen">
        <div className="flex-1">
          <OnboardingSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="zoom">
      {/* Header */}
      <header className="bg-[var(--header-bg)] border-b border-[var(--primary-border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[var(--contrast-color)]">
            Onboarding
          </h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-[500px]:w-[calc(100vw-4rem)] max-w-3xl mx-auto max-sm:px-2 px-4 max-sm:py-4 py-8">
        <div className="space-y-6">
          {/* Step 1: Set Preferences */}
          <div className="bg-[var(--modal-bg)] border border-[var(--modal-border)] rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-blue-600/10 border-b border-[var(--modal-border)]">
              <div className="p-6 max-sm:p-3 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center">
                    <svg
                      className="size-7 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-[var(--contrast-color)]">
                      {hasExistingProject
                        ? "Project Preferences"
                        : "Set your preferences"}
                    </h2>
                    <p className="text-[var(--secondary-text)] text-sm">
                      Configure the game and coupon settings
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {(steps.preferences.completed ||
                    projectId ||
                    hasExistingProject ||
                    embedToken) &&
                    !isVerified && ( // Add this condition to hide when verified
                      <div className="flex items-center gap-3">
                        <button
                          onClick={handleRefreshVerification}
                          className="text-sm text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-4 h-4 ${
                              checkingVerification ? "animate-spin" : ""
                            }`}
                          />
                          <span>
                            {checkingVerification ? "Verifying..." : "Verify"}
                          </span>
                        </button>

                        <div
                          className="w-3 h-3 bg-orange-400 rounded-full animate-pulse"
                          title="Waiting for verification"
                        />
                      </div>
                    )}
                  {isVerified && (
                    <div className="w-8 h-8 bg-[var(--onboarding-checkmark)] rounded-full flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-[var(--dashboard-positive-text)]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 max-sm:p-3">
              <div className="space-y-8">
                {/* Website URL */}
                <div className="space-y-3">
                  <label className="flex items-center space-x-2 text-sm font-medium text-[var(--contrast-color)]">
                    <svg
                      className="w-5 h-5 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                    <span>Your Website URL</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="your-escape-room.com"
                      value={formData.websiteUrl || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, websiteUrl: e.target.value })
                      }
                      className="bg-[var(--modal-secondary-bg)] border border-[var(--modal-border)] text-[var(--contrast-color)] px-4 py-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Game Settings */}
                <div className="bg-[var(--modal-secondary-bg)]/50 rounded-xl p-6 max-sm:p-3 border border-[var(--modal-border)]">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-purple-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--contrast-color)]">
                      Game Triggers
                    </h3>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start space-x-4 p-4 bg-[var(--modal-bg)] rounded-lg border border-[var(--modal-border)]">
                      <div className="flex items-center mt-1">
                        <input
                          type="checkbox"
                          id="exitIntentEnabled"
                          checked={formData.exitIntentEnabled}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              exitIntentEnabled: e.target.checked,
                            })
                          }
                          className="checkboxButton appearance-none w-5 h-5 border-2
                            border-[var(--coupons-text-secondary)] rounded-sm
                            cursor-pointer checked:bg-[var(--primary-accent)]
                            checked:border-[var(--primary-accent)]
                            checked:bg-[url('/icon-checkmark.svg')] checked:bg-center
                            checked:bg-no-repeat checked:bg-[length:14px_14px]
                            hover:border-[var(--primary-border-hover)]
                          "
                        />
                      </div>
                      <div className="flex-1">
                        <label
                          htmlFor="exitIntentEnabled"
                          className="text-[var(--contrast-color)] font-medium cursor-pointer"
                        >
                          Exit Intent Detection
                        </label>
                        <p className="text-[var(--components-main-color)] text-sm mt-1">
                          Show the game when the user moves the cursor toward
                          the browser's exit.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4 p-4 bg-[var(--modal-bg)] rounded-lg border border-[var(--modal-border)]">
                      <div className="flex items-center mt-1 bg-transparent">
                        <input
                          type="checkbox"
                          id="timeSpentEnabled"
                          checked={formData.timeSpentEnabled}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              timeSpentEnabled: e.target.checked,
                            })
                          }
                          className="checkboxButton appearance-none w-5 h-5 border-2
                            border-[var(--coupons-text-secondary)] rounded-sm
                            cursor-pointer checked:bg-[var(--primary-accent)]
                            checked:border-[var(--primary-accent)]
                            checked:bg-[url('/icon-checkmark.svg')] checked:bg-center
                            checked:bg-no-repeat checked:bg-[length:14px_14px]
                            hover:border-[var(--primary-border-hover)]
                          "
                        />
                      </div>
                      <div className="flex-1">
                        <label
                          htmlFor="timeSpentEnabled"
                          className="text-[var(--contrast-color)] font-medium cursor-pointer"
                        >
                          Time-based Trigger
                        </label>
                        <p className="text-[var(--components-main-color)] text-sm mt-1">
                          Show the game after the user spends a specific amount
                          of time on the page.
                        </p>

                        {formData.timeSpentEnabled && (
                          <div className="mt-4">
                            <div className="flex items-center space-x-1.5">
                              <svg
                                className="w-4 h-4 text-blue-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              <label className="text-sm font-medium text-[var(--secondary-text)]">
                                Delay (seconds)
                              </label>
                            </div>
                            <input
                              type="number"
                              required
                              min="1"
                              value={formData.timeSpentSeconds}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  timeSpentSeconds: e.target.value,
                                })
                              }
                              className="mt-2 bg-[var(--modal-secondary-bg)] border border-[var(--modal-border)] text-[var(--contrast-color)] px-3 py-2 rounded-lg w-32 focus:outline-none focus:ring-2 focus:ring-blue-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield] disabled:cursor-not-allowed"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Excluded Referrers */}
                <div className="bg-[var(--modal-secondary-bg)]/50 rounded-xl p-6 max-sm:p-3 border border-[var(--modal-border)]">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-red-600/20 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-red-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--contrast-color)]">
                      Excluded Referrers
                    </h3>
                  </div>

                  <p className="text-[var(--components-main-color)] text-sm mb-4">
                    Prevent the game from showing when visitors come from
                    specific websites.
                  </p>

                  <div className="mb-2 p-3 bg-[var(--modal-bg)] rounded-lg border border-[var(--modal-border)]">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <label className="text-[var(--contrast-color)] font-medium">
                          {formData.excludedReferrersMode === "exclude"
                            ? "Block game for listed referrers"
                            : "Show game only for listed referrers"}
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            excludedReferrersMode:
                              formData.excludedReferrersMode === "exclude"
                                ? "include"
                                : "exclude",
                          });
                        }}
                        className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer ${
                          formData.excludedReferrersMode === "exclude"
                            ? "bg-red-600 focus:ring-red-500"
                            : "bg-green-600 focus:ring-green-500"
                        }`}
                      >
                        <span
                          className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-200 ${
                            formData.excludedReferrersMode === "exclude"
                              ? "translate-x-1"
                              : "translate-x-7"
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {formData.excludedReferrers.map((referrer, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="flex-1 relative">
                          <input
                            type="text"
                            placeholder="e.g. Morty.app"
                            value={referrer}
                            onChange={(e) => {
                              const newReferrers = [
                                ...formData.excludedReferrers,
                              ];
                              newReferrers[index] = e.target.value;
                              setFormData({
                                ...formData,
                                excludedReferrers: newReferrers,
                              });
                            }}
                            className="bg-[var(--modal-bg)] border border-[var(--modal-border)] text-[var(--contrast-color)] px-4 py-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                          />
                        </div>
                        {formData.excludedReferrers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newReferrers =
                                formData.excludedReferrers.filter(
                                  (_, i) => i !== index
                                );
                              setFormData({
                                ...formData,
                                excludedReferrers: newReferrers,
                              });
                            }}
                            className="p-3 text-red-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all duration-200 cursor-pointer"
                            title="Remove referrer"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          excludedReferrers: [
                            ...formData.excludedReferrers,
                            "",
                          ],
                        });
                      }}
                      className="flex items-center space-x-2 text-blue-500 hover:text-blue-600 transition-colors duration-200 mt-2 cursor-pointer"
                    >
                      <svg
                        className="w-5 h-5"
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
                      <span>Add Another Referrer</span>
                    </button>
                  </div>
                </div>

                {/* Coupon Settings */}
                <div className="bg-[var(--coupons-green-bg)] rounded-xl p-6 max-sm:p-3 border border-green-500/20">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <span className="text-[var(--dashboard-positive-text)] font-bold">
                        %
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--contrast-color)]">
                      Coupon Configuration
                    </h3>
                  </div>

                  {/* Discount Type Toggle */}

                  <div className="space-y-4 mb-6 text-center">
                    <div className="relative bg-[var(--modal-secondary-bg)] p-1 rounded-xl border border-[var(--modal-border)] inline-flex max-[500px]:flex-col max-[500px]:w-full max-[500px]:max-w-xs max-[500px]:mx-auto">
                      {/* Animated Background Slider - Horizontal */}
                      <div
                        className="absolute top-1 bottom-1 bg-gradient-to-r from-green-600 to-green-700 rounded-lg transition-all duration-300 ease-in-out shadow-lg min-[501px]:block max-[500px]:hidden"
                        style={{
                          width: "calc(50% - 4px)",
                          left:
                            formData.discountType === "fixed"
                              ? "4px"
                              : "calc(50% + 0px)",
                        }}
                      />

                      {/* Animated Background Slider - Vertical */}
                      <div
                        className="absolute left-1 right-1 bg-gradient-to-r from-green-600 to-green-700 rounded-lg transition-all duration-300 ease-in-out shadow-lg min-[501px]:hidden max-[500px]:block"
                        style={{
                          height: "calc(50% - 4px)",
                          top:
                            formData.discountType === "fixed"
                              ? "4px"
                              : "calc(50% + 0px)",
                        }}
                      />

                      {/* Fixed Amount Option */}
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, discountType: "fixed" })
                        }
                        className={`relative z-10 px-6 py-3 rounded-lg font-medium transition-all duration-300 ease-in-out flex items-center space-x-2 cursor-pointer disabled:cursor-not-allowed ${
                          formData.discountType === "fixed"
                            ? "text-white"
                            : "text-[var(--secondary-text)] hover:text-[var(--contrast-color)]"
                        }`}
                      >
                        <span className="text-lg font-bold">$</span>
                        <span>Fixed Amount</span>
                      </button>

                      {/* Percentage Option */}
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            discountType: "percentage",
                          })
                        }
                        className={`relative z-10 px-6 py-3 rounded-lg font-medium transition-all duration-300 ease-in-out flex items-center space-x-2 cursor-pointer disabled:cursor-not-allowed ${
                          formData.discountType === "percentage"
                            ? "text-white"
                            : "text-[var(--secondary-text)] hover:text-[var(--contrast-color)]"
                        }`}
                      >
                        <span className="text-lg font-bold">%</span>
                        <span>Percentage</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-sm:p-3">
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-[var(--contrast-color)]">
                        Discount Value
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          required
                          min="1"
                          max={formData.discountType === "fixed" ? "99" : "100"}
                          value={formData.discountValue || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              discountValue: e.target.value,
                            })
                          }
                          className="bg-[var(--modal-secondary-bg)] border border-[var(--modal-border)] text-[var(--contrast-color)] px-4 py-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield] disabled:cursor-not-allowed"
                        />
                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[var(--components-main-color)]">
                          {formData.discountType === "fixed" ? "$" : "%"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-[var(--contrast-color)]">
                        Expires In (Days)
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.couponExpiryDays || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            couponExpiryDays: e.target.value,
                          })
                        }
                        className="bg-[var(--modal-secondary-bg)] border border-[var(--modal-border)] text-[var(--contrast-color)] px-4 py-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield] disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 mt-6 text-center">
                    <label className="block text-sm font-medium text-[var(--contrast-color)]">
                      Coupon Code:
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ESCAPE50"
                      value={formData.couponCode || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          couponCode: e.target.value
                            .replace(/\s/g, "")
                            .toUpperCase(),
                        })
                      }
                      className="bg-[var(--modal-secondary-bg)] border border-[var(--modal-border)] text-[var(--contrast-color)] px-4 py-3 rounded-lg w-full uppercase focus:outline-none focus:ring-2 focus:ring-green-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield] disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                {
                  <div className="flex justify-end pt-4 space-x-3">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handlePreferencesSubmit}
                      className="flex items-center bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white py-3 px-8 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none cursor-pointer"
                    >
                      {isLoading ? (
                        <div className="flex items-center space-x-2">
                          <svg
                            className="w-4 h-4 animate-spin"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                          </svg>
                          <span>
                            {hasExistingProject ? "Updating..." : "Saving..."}
                          </span>
                        </div>
                      ) : (
                        <>
                          {hasExistingProject ? (
                            <>
                              <Save className="w-4 h-4 mr-2" />
                              Update Project
                            </>
                          ) : (
                            "Save Preferences"
                          )}
                        </>
                      )}
                    </button>
                  </div>
                }

                {/* Embed Script - Only show after form submission */}
                {embedScript && (
                  <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl max-sm:p-3 p-6 border border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-blue-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            Your Embed Script
                          </h3>
                          <p className="text-slate-400 text-sm">
                            Add this to your website's &lt;head&gt; section
                          </p>
                        </div>
                      </div>
                    </div>

                    {!isVerified && !hasExistingProject && (
                      <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
                          <p className="text-orange-400 text-sm">
                            Script verification pending. Install and refresh to
                            verify.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="relative">
                      <pre className="bg-black/50 max-[850px]:p-2 p-4 rounded-lg max-[850px]:text-xs text-sm text-green-400 border border-slate-700 max-[850px]:whitespace-pre-wrap max-[850px]:break-all max-[850px]:overflow-hidden overflow-x-auto max-[850px]:max-w-full">
                        {embedScript}
                      </pre>
                      <button
                        type="button"
                        onClick={async (e) => {
                          const button = e.currentTarget;
                          const originalHTML = button.innerHTML;

                          button.innerHTML = `
                            <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Copied</span>
                          `;

                          await navigator.clipboard.writeText(embedScript);
                          toast(
                            "success",
                            "Embed script copied to clipboard!",
                            { title: "Copied", duration: 5000 }
                          );

                          setTimeout(() => {
                            button.innerHTML = originalHTML;
                          }, 3000);
                        }}
                        className="absolute max-[850px]:top-1 max-[850px]:right-1 max-[850px]:px-2 max-[850px]:py-1 max-[850px]:text-xs top-3 right-3 bg-blue-700 hover:bg-blue-800 border border-blue-500/30 text-blue-100 px-3 py-1.5 rounded-md text-sm transition-colors flex items-center space-x-2 cursor-pointer"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="max-[850px]:size-3 size-3.5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"
                          />
                        </svg>
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Team Members - Always show header, content only if preferences completed */}
          <div className="bg-[var(--modal-bg)] border border-[var(--modal-border)] rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-green-600/10 via-blue-600/10 to-green-600/10 border-b border-[var(--modal-border)]">
              <div className="p-6 max-sm:p-3 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-600/20 rounded-xl flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="size-7 text-[var(--dashboard-positive-text)]"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-[var(--contrast-color)]">
                      {hasExistingProject
                        ? "Team Management"
                        : "Invite team members"}
                    </h2>
                    <p className="text-[var(--components-main-color)] text-sm">
                      Add team members and manage data access
                    </p>
                  </div>
                </div>
                {steps.preferences.completed && (
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  </div>
                )}
              </div>
            </div>
            {steps.preferences.completed && (
              <div className="p-6 max-sm:p-3">
                <div className="space-y-6">
                  {/* Current Team */}
                  {teamMembers.length > 0 && (
                    <div className="space-y-4">
                      <div className="grid gap-3">
                        {teamMembers.map((member, index) => (
                          <div
                            key={member.id}
                            className="group flex items-center justify-between bg-[var(--modal-secondary-bg)] p-4 rounded-xl border border-[var(--modal-border)] hover:bg-[var(--modal-option-hover)] hover:border-[var(--primary-border-color)] transition-all duration-200 overflow-auto"
                          >
                            <div className="flex items-center space-x-4">
                              <div className="relative">
                                {member.user.image ? (
                                  <img
                                    src={member.user.image}
                                    alt={member.user.name}
                                    className="w-11 h-11 rounded-full border-2 border-[var(--modal-border)] group-hover:border-[var(--primary-border-color)] transition-colors"
                                  />
                                ) : (
                                  <div className="w-11 h-11 rounded-full border-2 border-[var(--modal-border)] group-hover:border-[var(--primary-border-color)] bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center transition-all">
                                    <span className="text-[var(--contrast-color)] font-semibold text-sm">
                                      {member.user.name
                                        ?.charAt(0)
                                        ?.toUpperCase()}
                                    </span>
                                  </div>
                                )}
                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-[var(--modal-bg)] flex items-center justify-center"></div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2">
                                  <p className="font-semibold text-[var(--contrast-color)] truncate">
                                    {member.user.name}
                                  </p>
                                </div>
                                <p className="text-sm text-[var(--components-main-color)] truncate">
                                  {member.user.email}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <span className="text-xs px-3 py-1.5 rounded-full text-blue-500 font-medium border border-blue-500/30 whitespace-nowrap">
                                {member.role}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Invite Section */}
                  <div className="bg-gradient-to-br from-[var(--modal-secondary-bg)]/30 to-[var(--modal-secondary-bg)]/60 rounded-xl p-6 max-sm:p-3 border border-[var(--modal-border)] backdrop-blur-sm">
                    <div
                      className={`flex items-center justify-between ${
                        inviteLink ? "mb-6" : "mb-0"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex items-center justify-center">
                          <svg
                            className="ml-1 max-[420px]:ml-0.5 w-5 h-5 text-blue-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                            />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-[var(--contrast-color)]">
                            Invite New Member
                          </h3>
                          <p className="text-sm text-[var(--components-main-color)]">
                            Invite links expire 24 hours after they are created.
                          </p>
                        </div>
                      </div>

                      {!inviteLink && (
                        <button
                          type="button"
                          onClick={generateInviteLink}
                          className="group bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 flex items-center space-x-2 cursor-pointer"
                        >
                          <svg
                            className="w-4 h-4 transition-transform group-hover:rotate-12"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                            />
                          </svg>
                          <span>Generate Link</span>
                        </button>
                      )}
                    </div>

                    {inviteLink && (
                      <div className="space-y-5">
                        {/* Invite Link Display */}
                        <div className="bg-[var(--modal-bg)] p-5 rounded-xl border border-[var(--modal-border)] shadow-sm">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-2">
                              <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                <svg
                                  className="w-3.5 h-3.5 text-blue-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                  />
                                </svg>
                              </div>
                              <label className="max-[420px]:hidden text-sm font-semibold text-[var(--contrast-color)]">
                                Secure Invite Link
                              </label>
                            </div>

                            <div className="flex items-center space-x-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await navigator.clipboard.writeText(
                                    inviteLink
                                  );
                                  toast("success", "Invite link copied!", {
                                    title: "Copied",
                                    duration: 5000,
                                  });
                                }}
                                className="group flex items-center space-x-1.5 text-sm text-[var(--copy-text)] hover:text-[var(--copy-text-hover)] bg-[var(--copy-bg)] px-3 py-1.5 rounded-lg transition-all duration-200 border border-blue-500/20 hover:border-blue-500/40 cursor-pointer"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth={1.5}
                                  stroke="currentColor"
                                  className="w-3.5 h-3.5 transition-transform group-hover:scale-110"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"
                                  />
                                </svg>
                                <span className="font-medium">Copy</span>
                              </button>
                            </div>
                          </div>

                          <div className="text-sm text-[var(--components-main-color)] break-all bg-[var(--modal-secondary-bg)] p-4 rounded-lg border border-[var(--modal-border)] font-mono selection:bg-blue-500/20">
                            {inviteLink}
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={checkInviteStatus}
                            disabled={verifyingInvite}
                            className="group bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2 shadow-sm hover:shadow-md cursor-pointer"
                          >
                            {verifyingInvite ? (
                              <>
                                <svg
                                  className="w-4 h-4 animate-spin"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                  />
                                </svg>
                                <span>Checking...</span>
                              </>
                            ) : (
                              <>
                                <svg
                                  className="w-5 h-5 transition-transform group-hover:scale-110 max-[460px]:hidden"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                                <span>Verify Status</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={generateInviteLink}
                            className="group bg-[var(--modal-secondary-bg)] hover:bg-[var(--modal-option-hover)] text-[var(--contrast-color)] py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2 border border-[var(--modal-border)] hover:border-[var(--primary-border-color)] cursor-pointer"
                          >
                            <svg
                              className="w-4 h-4 transition-transform duration-400 transform group-hover:rotate-180 max-[460px]:hidden"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                              />
                            </svg>
                            <span>New Link</span>
                          </button>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-[var(--components-main-color)]">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <span>
                            You can add more team members later in team.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons - Only show in onboarding mode */}
                  {hasExistingProject && (
                    <div className="flex justify-between items-center pt-6 border-t border-[var(--modal-border)]">
                      <div className="flex space-x-3 ml-auto">
                        <button
                          type="button"
                          onClick={() => handleSkip("team")}
                          className="text-[var(--components-main-color)] hover:text-[var(--contrast-color)] py-2.5 px-6 max-sm:px-3 rounded-xl transition-all duration-200 border border-[var(--modal-border)] hover:border-[var(--primary-border-color)] hover:bg-[var(--modal-secondary-bg)] font-medium cursor-pointer"
                        >
                          Skip for now
                        </button>

                        <button
                          type="button"
                          onClick={() => completeStep("team")}
                          className="group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-2.5 px-8 max-sm:px-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center space-x-2 cursor-pointer"
                        >
                          <span>Complete Setup</span>
                          <svg
                            className="w-4 h-4 transition-transform group-hover:translate-x-0.5 max-[412px]:hidden"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
