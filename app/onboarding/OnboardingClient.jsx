"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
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

  // Initialize steps based on project data
  useEffect(() => {
    const initializeSteps = async () => {
      try {
        const response = await fetch("/api/projects/status");
        if (response.ok) {
          const data = await response.json();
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
          if (data.setupVerified) {
            setIsVerified(true);
          }
        }
      } catch (error) {
        console.error("Error fetching project status:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSteps();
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
    couponType: "random",
    couponCode: "",
    discountPercentage: 20,
    expiresInDays: 7,
    teamMembers: [],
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
          const verifyResponse = await fetch(
            `/api/projects/${data.projectId}/verify`,
            {
              method: "POST",
            }
          );

          if (verifyResponse.ok) {
            toast.success("Website setup verified successfully!");
          }
        }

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
      toast.error(
        "Verification timed out. Please try manually verifying again."
      );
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

      const check = async () => {
        const verified = await checkVerificationStatus(token);
        if (verified) {
          setCheckingVerification(false);
          return;
        }

        if (!isVerified) {
          setVerificationAttempts((prev) => prev + 1);
          const delay = getVerificationDelay();
          if (delay === null) return; // Stop checking if we've exceeded the time limit
          timeoutId = setTimeout(check, delay);
        }
      };

      check();

      // Return cleanup function
      return () => {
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
      toast.error(
        `Please wait ${Math.ceil(
          (5000 - timeSinceLastClick) / 1000
        )} seconds before verifying again`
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
        toast.success("Website setup verified successfully!");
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
            const data = await response.json();
            toast.success("Setup completed successfully!");
            setTimeout(() => router.push("/dashboard"), 1000);
          }
        } catch (error) {
          console.error("Error completing onboarding:", error);
          toast.error("Failed to complete setup. Please try again.");
        }
      }
    } catch (error) {
      console.error("Error completing step:", error);
      toast.error("Failed to complete step. Please try again.");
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
        exitIntentEnabled: formData.exitIntentEnabled,
        timeSpentEnabled: formData.timeSpentEnabled,
        timeSpentSeconds: parseInt(formData.timeSpentSeconds),
        coupon: {
          code:
            formData.couponType === "random"
              ? generateRandomCode()
              : formData.couponCode,
          discountPercentage: parseInt(formData.discountPercentage),
          expiresAt: new Date(
            Date.now() + parseInt(formData.expiresInDays) * 24 * 60 * 60 * 1000
          ),
        },
      };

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

      toast.success(
        "Preferences saved! Add the script to your website to continue."
      );
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error(error.message || "Something went wrong. Please try again.");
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
      toast.error("Failed to complete step. Please try again.");
    }
  };

  const handleSkip = (step) => {
    completeStep(step);
  };

  const toggleStep = (stepName) => {
    // Prevent opening team step if preferences not completed
    if (stepName === "team" && !steps.preferences.completed) {
      toast.error("Please complete the preferences step first");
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

  // Check for completion and redirect
  useEffect(() => {
    const allCompleted = Object.values(steps).every((step) => step.completed);
    if (allCompleted) {
      const completeOnboarding = async () => {
        try {
          const response = await fetch("/api/user/onboarding", {
            method: "POST",
          });
          if (response.ok) {
            const data = await response.json();
            if (data.isFirstCompletion) {
              toast.success("Setup completed successfully!");
              setTimeout(() => router.push("/dashboard"), 1000);
            }
          }
        } catch (error) {
          console.error("Error completing onboarding:", error);
        }
      };
      completeOnboarding();
    }
  }, [steps, router]);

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
                      Coupon Type
                    </label>
                    <select
                      value={formData.couponType}
                      onChange={(e) =>
                        setFormData({ ...formData, couponType: e.target.value })
                      }
                      className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="random">Random Code</option>
                      <option value="custom">Custom Code</option>
                    </select>
                  </div>

                  {formData.couponType === "custom" && (
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Custom Coupon Code
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="ESCAPE2024"
                        value={formData.couponCode}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            couponCode: e.target.value.toUpperCase(),
                          })
                        }
                        className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}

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
                          toast.success("Embed script copied to clipboard!");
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
              className={
                !steps.preferences.completed
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }
            >
              <form onSubmit={handleTeamSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Team Member Email
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="email"
                      placeholder="team@example.com"
                      className="bg-[#2A2A2B] text-white px-4 py-2 rounded-md flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => handleSkip("team")}
                    className="text-gray-400 hover:text-white py-2 px-4 rounded-md transition duration-200"
                  >
                    Skip
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md transition duration-200"
                  >
                    Continue
                  </button>
                </div>
              </form>
            </Step>
          </div>
        </main>
      </div>
    </div>
  );
}
