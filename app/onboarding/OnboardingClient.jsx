"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import Step from "./components/Step";
import Sidebar from "@/components/Sidebar";
import OnboardingSkeleton from "@/app/components/skeletons/OnboardingSkeleton";

export default function OnboardingClient({ user }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [embedScript, setEmbedScript] = useState("");
  const [embedToken, setEmbedToken] = useState("");
  const [verificationAttempts, setVerificationAttempts] = useState(0);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verificationStartTime, setVerificationStartTime] = useState(null);
  const [showPulse, setShowPulse] = useState(false);
  const [manualRefreshTriggered, setManualRefreshTriggered] = useState(false);
  const [lastVerifyClick, setLastVerifyClick] = useState(0);

  const [teamMembers, setTeamMembers] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [verifyingInvite, setVerifyingInvite] = useState(false);

  // Initialize steps and form data based on project status
  useEffect(() => {
    const initializeData = async () => {
      try {
        const response = await fetch("/api/projects/status");
        if (response.ok) {
          const data = await response.json();

          // Update steps status
          setSteps({
            preferences: {
              completed: data.setupVerified || false,
              open: !data.setupVerified,
            },
            team: {
              completed: data.teamMembersCompleted || false,
              open: data.setupVerified && !data.teamMembersCompleted,
            },
          });

          // If project exists, update form data with existing values
          if (data.project) {
            setFormData({
              websiteUrl: data.project.websiteUrl || "",
              exitIntentEnabled:
                data.project.settings?.exitIntentEnabled ?? true,
              timeSpentEnabled:
                data.project.settings?.timeSpentEnabled ?? false,
              timeSpentSeconds: data.project.settings?.timeSpentSeconds ?? 300,
              discountPercentage:
                data.project.settings?.discountPercentage ?? 15,
              expiresInDays: data.project.settings?.couponExpiryDays ?? 7,
            });

            // If project is verified, set verification status
            if (data.project.setupVerified) {
              setIsVerified(true);

              // If embed token exists, set it
              if (data.project.embedToken) {
                setEmbedToken(data.project.embedToken);
                const baseUrl = window.location.origin;
                setEmbedScript(
                  `<script src="${baseUrl}/api/embed/${data.project.embedToken}" defer></script>`
                );
              }
            }

            // Initialize team members if project exists
            if (data.project) {
              setTeamMembers(data.project.members || []);

              // If there's an active invite token, set the invite link
              const activeToken = data.project.inviteTokens?.[0];
              if (activeToken) {
                const baseUrl = window.location.origin;
                setInviteLink(
                  `${baseUrl}/invite/${data.project._id}?token=${activeToken.token}`
                );
              }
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
  }, []);

  const [steps, setSteps] = useState({
    preferences: { completed: false, open: true },
    team: { completed: false, open: false },
  });

  const [formData, setFormData] = useState({
    websiteUrl: "",
    exitIntentEnabled: true,
    timeSpentEnabled: false,
    timeSpentSeconds: 300,
    discountPercentage: 15,
    expiresInDays: 7,
  });

  // Function to check verification status
  const checkVerificationStatus = async (token) => {
    try {
      const response = await fetch(`/api/projects/activity/${token}`, {
        method: "GET",
      });

      if (!response.ok) {
        const data = await response.json();
        if (data.error === "Project already verified") {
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
          return true;
        }
        throw new Error(data.error || "Failed to check verification status");
      }

      const data = await response.json();
      if (data.verified) {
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

        // Update project model with the correct project ID
        if (data.projectId) {
          await fetch(`/api/projects/${data.projectId}/verify`, {
            method: "POST",
          });
        }

        toast("success", "Website setup verified successfully.", {
          title: "Success",
          duration: 5000,
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error("Verification status check error:", error);
      return false;
    }
  };

  const getVerificationDelay = () => {
    if (!verificationStartTime) return 20000; // Default to 20s if no start time

    const elapsedMinutes = (Date.now() - verificationStartTime) / (60 * 1000);

    if (elapsedMinutes <= 2) {
      return 20000; // First 2 minutes: every 20 seconds
    } else if (elapsedMinutes <= 12) {
      return 12000; // Next 10 minutes: every 12 seconds
    } else if (elapsedMinutes <= 24) {
      return 30000; // Next 12 minutes: every 30 seconds
    } else {
      setCheckingVerification(false);
      toast("warning", "Verification timed out. Please try verifying manually.", {
        title: "Verification Timeout",
        duration: 7000,
      });
      return null;
    }
  };

  // Start verification checking with new timing logic
  const startVerificationCheck = useCallback(
    async (token, isRefresh = false) => {
      if (!token || (checkingVerification && !isRefresh) || isVerified) return;

      // Reset start time if this is a fresh start or refresh
      if (!verificationStartTime || isRefresh) {
        setVerificationStartTime(Date.now());
      }

      // Only set checking state if it's a manual refresh
      if (!isRefresh) {
        setCheckingVerification(false);
      }

      let timeoutId;
      let isActive = true; // Add flag to track if check should continue

      const check = async () => {
        if (!isActive) return; // Stop if no longer active

        const verified = await checkVerificationStatus(token);
        if (verified) {
          setCheckingVerification(false);
          isActive = false; // Stop further checks
          return;
        }

        if (!isVerified && isActive) {
          setVerificationAttempts((prev) => prev + 1);
          const delay = getVerificationDelay();
          if (delay === null) {
            isActive = false; // Stop if we've exceeded time limit
            return;
          }
          timeoutId = setTimeout(check, delay);
        }
      };

      check();

      // Return cleanup function
      return () => {
        isActive = false; // Prevent new checks from starting
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        setCheckingVerification(false);
      };
    },
    [checkingVerification, isVerified, verificationStartTime]
  );

  // Manual refresh function with cooldown
  const handleRefreshVerification = useCallback(() => {
    const now = Date.now();
    const timeSinceLastClick = now - lastVerifyClick;

    if (timeSinceLastClick < 5000) {
      // 5 seconds cooldown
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

    if (embedToken) {
      setLastVerifyClick(now);
      setManualRefreshTriggered(true);
      setCheckingVerification(true);
      startVerificationCheck(embedToken, true).finally(() => {
        setTimeout(() => {
          setCheckingVerification(false);
          setManualRefreshTriggered(false);
        }, 1000);
      });
    }
  }, [embedToken, startVerificationCheck, lastVerifyClick]);

  // Start verification check when embed token is set
  useEffect(() => {
    let cleanup;
    if (embedToken && !isVerified) {
      // Only start checking if not already verified
      cleanup = startVerificationCheck(embedToken);
    }
    return () => {
      if (typeof cleanup === "function") {
        cleanup();
      }
    };
  }, [embedToken, startVerificationCheck, isVerified]);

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

      // Check if all steps are completed
      const newSteps = {
        ...steps,
        [step]: { completed: true, open: false },
      };

      const allCompleted = Object.values(newSteps).every((s) => s.completed);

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
            setTimeout(() => router.replace("/dashboard"), 0); // 800ms delay before redirect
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

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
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

      const formattedData = {
        websiteUrl: formatUrl(formData.websiteUrl),
        settings: {
          exitIntentEnabled: formData.exitIntentEnabled,
          timeSpentEnabled: formData.timeSpentEnabled,
          timeSpentSeconds: parseInt(formData.timeSpentSeconds),
          discountPercentage: parseInt(formData.discountPercentage),
          couponExpiryDays: parseInt(formData.expiresInDays),
        },
      };

      // Create project
      const projectResponse = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formattedData),
      });

      if (!projectResponse.ok) {
        const error = await projectResponse.json();
        throw new Error(error.error || "Failed to create project");
      }

      const project = await projectResponse.json();

      // Create initial statistics with coupon settings
      const statsResponse = await fetch(
        `/api/projects/${project._id}/statistics`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            discountPercentage: formattedData.settings.discountPercentage,
            couponExpiryDays: formattedData.settings.couponExpiryDays,
          }),
        }
      );

      if (!statsResponse.ok) {
        throw new Error("Failed to initialize statistics");
      }

      // Generate embed script
      const embedResponse = await fetch("/api/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ websiteUrl: formattedData.websiteUrl }),
      });

      if (!embedResponse.ok) {
        throw new Error("Failed to generate embed script");
      }

      const embedData = await embedResponse.json();
      const baseUrl = window.location.origin;
      const embedScriptTag = `<script src="${baseUrl}/api/embed/${embedData.token}" defer></script>`;
      setEmbedScript(embedScriptTag);
      setEmbedToken(embedData.token);
      setShowPulse(true);

      toast("success", "Add the script to your website to continue.", {
        title: "Preferences Saved",
        duration: 5000,
      });
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast("error", "Something went wrong. Please try again.", {
        title: "Error",
        duration: 7000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTeamSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/projects/team", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to update team members status");
      }

      setSteps((prev) => ({
        ...prev,
        team: { ...prev.team, completed: true, open: false },
      }));

      // Check if all steps are completed
      const allCompleted = Object.values(steps).every((s) => s.completed);
      if (allCompleted) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Error completing team step:", error);
      toast("error", "Failed to complete step. Please try again.", {
        title: "Step Failed",
        duration: 7000,
      });
    }
  };

  const handleSkip = (step) => {
    completeStep(step);
  };

  const toggleStep = (stepName) => {
    // Prevent opening team step if preferences not completed
    if (stepName === "team" && !steps.preferences.completed) {
      toast("info", "Please complete the preferences step first.", {
        title: "Incomplete Step",
        duration: 5000,
      });
      return;
    }

    setSteps((prev) => {
      const newSteps = { ...prev };
      // Toggle the clicked step
      newSteps[stepName] = {
        ...newSteps[stepName],
        open: !newSteps[stepName].open,
      };
      // Close other steps if this one is being opened
      if (newSteps[stepName].open) {
        Object.keys(newSteps).forEach((key) => {
          if (key !== stepName) {
            newSteps[key] = {
              ...newSteps[key],
              open: false,
            };
          }
        });
      }
      return newSteps;
    });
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
        <Sidebar />
        <div className="flex-1">
          <OnboardingSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0A0A0B]">
      <Sidebar />
      <div className="flex-1">
        {/* Header */}
        <header className="bg-[#1A1A1B] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white">Onboarding</h1>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="space-y-6">
            <Step
              title="Set your preferences"
              isCompleted={steps.preferences.completed}
              isOpen={steps.preferences.open}
              onToggle={() => toggleStep("preferences")}
              showRefresh={!steps.preferences.completed && embedToken}
              onRefresh={handleRefreshVerification}
              showPulse={showPulse && !steps.preferences.completed}
              isVerifying={checkingVerification && manualRefreshTriggered}
            >
              <form onSubmit={handlePreferencesSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Your Website URL
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="your-escape-room.com"
                    value={formData.websiteUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, websiteUrl: e.target.value })
                    }
                    className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Popup Settings</h3>
                  <div className="flex items-center space-x-2">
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
                      className="bg-[#2A2A2B] text-blue-600 rounded focus:ring-blue-500"
                    />
                    <label
                      htmlFor="exitIntentEnabled"
                      className="text-sm text-gray-400"
                    >
                      Show popup when user tries to leave the page
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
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
                      className="bg-[#2A2A2B] text-blue-600 rounded focus:ring-blue-500"
                    />
                    <label
                      htmlFor="timeSpentEnabled"
                      className="text-sm text-gray-400"
                    >
                      Show popup after user spends time on page
                    </label>
                  </div>

                  {formData.timeSpentEnabled && (
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Time spent on page (seconds)
                      </label>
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
                        className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Coupon Settings</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Discount Percentage
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="100"
                      value={formData.discountPercentage}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discountPercentage: e.target.value,
                        })
                      }
                      className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Expires In (Days)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.expiresInDays}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          expiresInDays: e.target.value,
                        })
                      }
                      className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md transition duration-200 disabled:opacity-50"
                  >
                    {isLoading ? "Saving..." : "Save Preferences"}
                  </button>
                </div>

                {embedScript && (
                  <div className="mt-6 p-4 bg-[#2A2A2B] rounded-lg">
                    <h3 className="text-lg font-semibold mb-3 text-white">
                      Your Embed Script
                    </h3>
                    <p className="text-sm text-gray-400 mb-3">
                      Add this script to your website to enable the escape room
                      popup.
                      {!isVerified && checkingVerification ? (
                        <span>
                          {" "}
                          Checking for script installation... (Attempt{" "}
                          {verificationAttempts})
                        </span>
                      ) : !isVerified ? (
                        <span>
                          The first step will be marked as complete once we
                          detect activity from your website.
                        </span>
                      ) : null}
                    </p>
                    <div className="relative">
                      <pre className="bg-[#1A1A1B] p-3 rounded text-sm overflow-x-auto text-white">
                        {embedScript}
                      </pre>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(embedScript);
                          toast(
                            "success",
                            "Embed script copied to clipboard!",
                            {
                              title: "Copied",
                              duration: 5000,
                            }
                          );
                        }}
                        className="absolute top-2 right-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </Step>

            <Step
              title="Invite team members"
              isCompleted={steps.team.completed}
              isOpen={steps.team.open}
              onToggle={() => toggleStep("team")}
              showPulse={false}
              disabled={!steps.preferences.completed}
            >
              <form onSubmit={handleTeamSubmit} className="space-y-6">
                {/* Current Team Members */}
                {teamMembers.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-white">
                      Current Team
                    </h3>
                    <div className="space-y-2">
                      {teamMembers.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between bg-[#2A2A2B] p-3 rounded-md"
                        >
                          <div className="flex items-center space-x-3">
                            {member.user.image && (
                              <img
                                src={member.user.image}
                                alt={member.user.name}
                                className="w-8 h-8 rounded-full"
                              />
                            )}
                            <div>
                              <p className="text-white">{member.user.name}</p>
                              <p className="text-sm text-gray-400">
                                {member.user.email}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm px-2 py-1 rounded-full bg-blue-500/10 text-blue-500">
                            {member.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Invite Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium text-white">
                      Invite New Member
                    </h3>
                    {!inviteLink && (
                      <button
                        type="button"
                        onClick={generateInviteLink}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
                      >
                        Generate Invite Link
                      </button>
                    )}
                  </div>

                  {/* Invite Link Display */}
                  {inviteLink && (
                    <div className="space-y-4">
                      <div className="bg-[#2A2A2B] p-4 rounded-md">
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-sm font-medium text-gray-400">
                            Invite Link
                          </label>
                          <button
                            type="button"
                            onClick={async () => {
                              await navigator.clipboard.writeText(inviteLink);
                              toast("success", "Invite link copied!", {
                                title: "Copied",
                                duration: 5000,
                              });
                            }}
                            className="text-sm text-blue-500 hover:text-blue-400"
                          >
                            Copy
                          </button>
                        </div>
                        <div className="text-sm text-gray-300 break-all">
                          {inviteLink}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={checkInviteStatus}
                        disabled={verifyingInvite}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 text-white py-2 px-4 rounded-md transition-colors"
                      >
                        {verifyingInvite ? "Checking..." : "Verify Join Status"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-4">
                  {steps.preferences.completed && (
                    <button
                      type="button"
                      onClick={() => handleSkip("team")}
                      className="text-gray-400 hover:text-white py-2 px-4 rounded-md transition-colors"
                    >
                      Skip
                    </button>
                  )}
                  {teamMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => completeStep("team")}
                      className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md transition-colors"
                    >
                      Complete Setup
                    </button>
                  )}
                </div>
              </form>
            </Step>
          </div>
        </main>
      </div>
    </div>
  );
}
