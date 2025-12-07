"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sun,
  Moon,
  Monitor,
  User,
  Save,
  X,
  LogOut,
  Palette,
  Globe,
  ChevronDown,
} from "lucide-react";
import { getInitialTheme, setTheme } from "@/utils/themeManager";
import { signOut } from "next-auth/react";

const ThemeToggle = ({ currentTheme, onThemeChange }) => {
  const themes = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="flex items-center space-x-1 bg-[var(--component-bg)] rounded-xl p-1.5 border border-[var(--primary-border-color)]/30">
      {themes.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          onClick={() => onThemeChange(value)}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 min-w-0 flex-1 justify-center sm:justify-start cursor-pointer ${
            currentTheme === value
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-[var(--contrast-color)] shadow-md shadow-blue-500/20 transform scale-[1.02]"
              : "text-[var(--secondary-text)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] hover:scale-[1.01]"
          }`}
        >
          <Icon size={16} className="flex-shrink-0" />
          <span className="hidden sm:inline truncate">{label}</span>
        </button>
      ))}
    </div>
  );
};

const TimezoneSelector = ({ projectId }) => {
  const [currentTimezone, setCurrentTimezone] = useState("UTC");
  const [selectedTimezone, setSelectedTimezone] = useState("UTC");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const dropdownRef = useRef(null);

  // Detect browser timezone
  const detectedTimezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  // All timezones
  const timezones = [
    // Most Common - US
    {
      value: "America/New_York",
      label: "Eastern Time - New York, Toronto, Miami",
      offset: "UTC-5/-4",
      region: "🇺🇸 United States",
    },
    {
      value: "America/Chicago",
      label: "Central Time - Chicago, Houston, Mexico City",
      offset: "UTC-6/-5",
      region: "🇺🇸 United States",
    },
    {
      value: "America/Denver",
      label: "Mountain Time - Denver, Salt Lake City, Calgary",
      offset: "UTC-7/-6",
      region: "🇺🇸 United States",
    },
    {
      value: "America/Los_Angeles",
      label: "Pacific Time - Los Angeles, San Francisco, Seattle, Vancouver",
      offset: "UTC-8/-7",
      region: "🇺🇸 United States",
    },

    // Most Common - Europe
    {
      value: "Europe/London",
      label: "London, Dublin, Lisbon",
      offset: "UTC+0/+1",
      region: "🇬🇧 Europe",
    },
    {
      value: "Europe/Paris",
      label: "Paris, Berlin, Rome, Madrid, Amsterdam, Brussels, Warsaw",
      offset: "UTC+1/+2",
      region: "🇪🇺 Europe",
    },
    {
      value: "Europe/Athens",
      label:
        "Athens, Istanbul, Sofia, Bucharest, Helsinki, Cairo, Johannesburg",
      offset: "UTC+2/+3",
      region: "🇬🇷 Europe",
    },
    {
      value: "Europe/Moscow",
      label: "Moscow, St. Petersburg, Nairobi",
      offset: "UTC+3",
      region: "🇷🇺 Europe",
    },

    // Most Common - Asia
    {
      value: "Asia/Dubai",
      label: "Dubai, Abu Dhabi",
      offset: "UTC+4",
      region: "🇦🇪 Middle East",
    },
    {
      value: "Asia/Kolkata",
      label: "Mumbai, Delhi, Kolkata, Colombo",
      offset: "UTC+5:30",
      region: "🇮🇳 Asia",
    },
    {
      value: "Asia/Shanghai",
      label: "Beijing, Shanghai, Hong Kong, Singapore, Perth, Manila",
      offset: "UTC+8",
      region: "🇨🇳 Asia",
    },
    {
      value: "Asia/Tokyo",
      label: "Tokyo, Osaka, Seoul",
      offset: "UTC+9",
      region: "🇯🇵 Asia",
    },

    // Most Common - Oceania
    {
      value: "Australia/Sydney",
      label: "Sydney, Melbourne, Brisbane",
      offset: "UTC+10/+11",
      region: "🇦🇺 Australia",
    },
    {
      value: "Pacific/Auckland",
      label: "Auckland, Wellington",
      offset: "UTC+12/+13",
      region: "🇳🇿 New Zealand",
    },

    // UTC
    {
      value: "UTC",
      label: "UTC (Coordinated Universal Time)",
      offset: "UTC+0",
      region: "🌍 Universal",
    },

    // --- Separator ---
    {
      value: "_separator_1",
      label: "───────── Other Americas ─────────",
      offset: "",
      region: "",
      isSeparator: true,
    },

    // Other Americas
    {
      value: "America/Anchorage",
      label: "Anchorage, Alaska",
      offset: "UTC-9/-8",
      region: "Americas",
    },
    {
      value: "America/Phoenix",
      label: "Phoenix (no DST)",
      offset: "UTC-7",
      region: "Americas",
    },
    {
      value: "America/Caracas",
      label: "Caracas, Halifax, Atlantic Canada",
      offset: "UTC-4",
      region: "Americas",
    },
    {
      value: "America/St_Johns",
      label: "St. John's, Newfoundland",
      offset: "UTC-3:30/-2:30",
      region: "Americas",
    },
    {
      value: "America/Sao_Paulo",
      label: "São Paulo, Rio de Janeiro, Buenos Aires",
      offset: "UTC-3/-2",
      region: "Americas",
    },
    {
      value: "Pacific/Honolulu",
      label: "Honolulu, Hawaii",
      offset: "UTC-10",
      region: "Americas",
    },

    {
      value: "_separator_2",
      label: "───────── Other Africa & Middle East ─────────",
      offset: "",
      region: "",
      isSeparator: true,
    },

    // Other Africa & Middle East
    {
      value: "Africa/Lagos",
      label: "Lagos, West Central Africa",
      offset: "UTC+1",
      region: "Africa",
    },
    {
      value: "Africa/Casablanca",
      label: "Casablanca",
      offset: "UTC+0/+1",
      region: "Africa",
    },
    {
      value: "Asia/Jerusalem",
      label: "Jerusalem, Beirut",
      offset: "UTC+2/+3",
      region: "Middle East",
    },
    {
      value: "Asia/Baghdad",
      label: "Baghdad, Kuwait, Riyadh",
      offset: "UTC+3",
      region: "Middle East",
    },
    {
      value: "Asia/Tehran",
      label: "Tehran",
      offset: "UTC+3:30/+4:30",
      region: "Middle East",
    },

    {
      value: "_separator_3",
      label: "───────── Other Asia ─────────",
      offset: "",
      region: "",
      isSeparator: true,
    },

    // Other Asia
    {
      value: "Asia/Karachi",
      label: "Karachi, Tashkent",
      offset: "UTC+5",
      region: "Asia",
    },
    {
      value: "Asia/Kathmandu",
      label: "Kathmandu",
      offset: "UTC+5:45",
      region: "Asia",
    },
    {
      value: "Asia/Dhaka",
      label: "Dhaka, Almaty",
      offset: "UTC+6",
      region: "Asia",
    },
    {
      value: "Asia/Yangon",
      label: "Yangon, Myanmar",
      offset: "UTC+6:30",
      region: "Asia",
    },
    {
      value: "Asia/Bangkok",
      label: "Bangkok, Hanoi, Jakarta",
      offset: "UTC+7",
      region: "Asia",
    },
    { value: "Asia/Taipei", label: "Taipei", offset: "UTC+8", region: "Asia" },

    {
      value: "_separator_4",
      label: "───────── Other Oceania ─────────",
      offset: "",
      region: "",
      isSeparator: true,
    },

    // Other Oceania
    {
      value: "Australia/Adelaide",
      label: "Adelaide",
      offset: "UTC+9:30/+10:30",
      region: "Australia",
    },
    {
      value: "Australia/Darwin",
      label: "Darwin",
      offset: "UTC+9:30",
      region: "Australia",
    },
  ];

  // Fetch current timezone
  useEffect(() => {
    const fetchTimezone = async () => {
      try {
        const response = await fetch(`/api/projects/${projectId}/timezone`);
        if (response.ok) {
          const data = await response.json();
          setCurrentTimezone(data.timezone || "UTC");
          setSelectedTimezone(data.timezone || "UTC");
        }
      } catch (error) {
        console.error("Failed to fetch timezone:", error);
      }
    };

    if (projectId) {
      fetchTimezone();
    }
  }, [projectId]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleUseDetected = () => {
    setSelectedTimezone(detectedTimezone);
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`/api/projects/${projectId}/timezone`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ timezone: selectedTimezone }),
      });

      if (response.ok) {
        setCurrentTimezone(selectedTimezone);
        setMessage("Timezone updated successfully!");
        setIsEditing(false);
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(error.message || "Failed to update timezone");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (error) {
      setMessage("An error occurred while updating timezone");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setSelectedTimezone(currentTimezone);
    setIsEditing(false);
    setIsOpen(false);
    setMessage("");
  };

  const selectedLabel =
    timezones.find((tz) => tz.value === selectedTimezone)?.label ||
    selectedTimezone;
  const currentLabel =
    timezones.find((tz) => tz.value === currentTimezone)?.label ||
    currentTimezone;

  return (
    <div className="bg-[var(--secondary-bg)] rounded-2xl shadow-xl border border-[var(--primary-border-color)]/50 mb-8">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-tl-2xl rounded-tr-2xl px-6 py-4 border-b border-[var(--primary-border-color)]/25">
        <h2 className="text-xl font-bold text-white flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-lg">
            <Globe size={20} className="text-white" />
          </div>
          Timezone Settings
        </h2>
        <p className="text-sm text-white/90 mt-1">
          Set your preferred timezone for accurate data display
        </p>
      </div>

      <div className="p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
              Current Timezone
            </label>

            {!isEditing ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 bg-[var(--component-bg)] border border-[var(--primary-border-color)]/50 rounded-xl px-4 py-3">
                  <span className="text-[var(--text-primary)] font-medium">
                    {currentLabel}
                  </span>
                  {timezones.find((tz) => tz.value === currentTimezone)
                    ?.offset && (
                    <span className="text-[var(--secondary-text)] text-sm ml-2">
                      (
                      {
                        timezones.find((tz) => tz.value === currentTimezone)
                          .offset
                      }
                      )
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl transition-all duration-200 flex items-center gap-2 justify-center group cursor-pointer shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                >
                  <Globe
                    size={16}
                    className="group-hover:scale-110 transition-transform"
                  />
                  Change Timezone
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Detected Timezone Info */}
                <div className="bg-blue-200/10 border border-blue-500/30 rounded-xl px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-base font-semibold text-[var(--contrast-color)]">
                        Detected:{" "}
                        {timezones.find((tz) => tz.value === detectedTimezone)
                          ?.label || detectedTimezone}
                      </p>
                      <p className="text-xs text-blue-800 dark:text-blue-200 mt-0.5">
                        {timezones.find((tz) => tz.value === detectedTimezone)
                          ?.offset || ""}
                      </p>
                    </div>
                    <button
                      onClick={handleUseDetected}
                      className="px-4 py-2 text-sm font-semibold text-[var(--primary-bg)] bg-[var(--contrast-color)] hover:bg-[var(--contrast-color)]/95 rounded-lg transition-all duration-200 cursor-pointer"
                    >
                      Use This
                    </button>
                  </div>
                </div>

                {/* Custom Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full px-4 py-3 bg-[var(--component-bg)] border-2 border-[var(--primary-border-color)]/50 text-[var(--text-primary)] font-medium text-sm sm:text-base text-left flex items-center justify-between rounded-xl transition-all hover:border-emerald-500/50 focus:outline-none focus:border-emerald-500/50 cursor-pointer"
                  >
                    <span className="flex flex-col">
                      <span className="font-semibold">{selectedLabel}</span>
                      <span className="text-xs text-[var(--secondary-text)] mt-0.5">
                        {timezones.find((tz) => tz.value === selectedTimezone)
                          ?.offset || ""}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[var(--secondary-text)] transition-transform flex-shrink-0 ml-2 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {isOpen && (
                    <div className="absolute z-50 w-full mt-2 bg-[var(--component-bg)] border-2 border-[var(--primary-border-color)]/50 rounded-xl shadow-2xl max-h-90 overflow-y-auto">
                      {timezones.map((timezone) =>
                        timezone.isSeparator ? (
                          <div
                            key={timezone.value}
                            className="px-4 py-2 text-xs font-bold text-[var(--secondary-text)] bg-[var(--hover-bg)]/50 border-b border-[var(--primary-border-color)]/30"
                          >
                            {timezone.label}
                          </div>
                        ) : (
                          <button
                            key={timezone.value}
                            type="button"
                            onClick={() => {
                              setSelectedTimezone(timezone.value);
                              setIsOpen(false);
                            }}
                            className={`w-full px-4 py-3 text-left text-sm transition-colors border-b border-[var(--primary-border-color)]/30 last:border-b-0 cursor-pointer ${
                              selectedTimezone === timezone.value
                                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold"
                                : "text-[var(--text-primary)] hover:bg-[var(--hover-bg)]"
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-medium">
                                {timezone.label}
                              </span>
                              <span
                                className={`text-xs font-mono ${
                                  selectedTimezone === timezone.value
                                    ? "text-white/80"
                                    : "text-[var(--secondary-text)]"
                                }`}
                              >
                                {timezone.offset}
                              </span>
                            </div>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="flex-1 sm:flex-none px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all duration-200 flex items-center gap-2 justify-center shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:transform-none cursor-pointer"
                  >
                    <Save size={16} />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1 sm:flex-none px-6 py-3 text-sm font-semibold text-[var(--components-main-color)] bg-[var(--hover-bg)] hover:bg-[var(--active-bg)] border border-[var(--primary-border-color)] hover:border-[var(--primary-border-color)] rounded-xl transition-all duration-200 flex items-center gap-2 justify-center cursor-pointer"
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {message && (
            <div
              className={`p-4 rounded-xl text-sm font-medium border transition-all duration-300 ${
                message.includes("successfully")
                  ? "bg-[var(--success-bg)] text-[var(--success-text)] border-[var(--success-border)]"
                  : "bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]"
              }`}
            >
              <div className="flex items-center gap-2">
                {message.includes("successfully") ? (
                  <div className="w-2 h-2 bg-[var(--success-text)] rounded-full"></div>
                ) : (
                  <div className="w-2 h-2 bg-[var(--danger-text)] rounded-full"></div>
                )}
                {message}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
const NameChangeSection = ({ session }) => {
  const [originalName, setOriginalName] = useState(session?.user?.name || "");
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(session?.user?.name || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = async () => {
    if (!newName.trim()) {
      setMessage("Name cannot be empty");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/user/updateName", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: newName.trim() }),
      });

      if (response.ok) {
        window.dispatchEvent(
          new CustomEvent("user-name-updated", {
            detail: {
              name: newName.trim(),
            },
          })
        );
        setOriginalName(newName);
        setMessage("Name updated successfully!");
        setIsEditing(false);
        setTimeout(() => setMessage(""), 3000);
      } else {
        const error = await response.json();
        setMessage(error.message || "Failed to update name");
      }
    } catch (error) {
      setMessage("An error occurred while updating your name");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setNewName(originalName);
    setIsEditing(false);
    setMessage("");
  };

  return (
    <div className="bg-[var(--secondary-bg)] rounded-2xl shadow-xl border border-[var(--primary-border-color)]/50 mb-8 overflow-hidden">
      <div className="profile-gradient px-6 py-4 border-b border-[var(--primary-border-color)]/25">
        <h2 className="text-xl font-bold text-[var(--contrast-color)] flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <User size={20} className="text-[var(--profile-icon)]" />
          </div>
          Profile Information
        </h2>
        <p className="text-sm text-[var(--contrast-color)] mt-1">
          Change your display name
        </p>
      </div>

      <div className="p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
              Display Name
            </label>

            {!isEditing ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 bg-[var(--component-bg)] border border-[var(--primary-border-color)]/50 rounded-xl px-4 py-3">
                  <span className="text-[var(--text-primary)] font-medium">
                    {newName || "No name set"}
                  </span>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-3 text-sm font-semibold text-[var(--profile-button-text)] bg-[var(--profile-button-bg)] hover:bg-[var(--profile-button-hover)] border border-[var(--profile-button-border)] hover:border-[var(--profile-button-border-hover)] rounded-xl transition-all duration-200 flex items-center gap-2 justify-center group cursor-pointer"
                >
                  <User
                    size={16}
                    className="group-hover:scale-110 transition-transform"
                  />
                  Edit Name
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-4 py-3 bg-[var(--component-bg)] border border-[var(--primary-border-color)]/35 rounded-xl text-[var(--text-primary)] placeholder-[var(--secondary-text)] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-base"
                    placeholder="Enter your new name"
                    maxLength={50}
                  />
                  <div className="absolute bottom-2 right-3 text-xs text-[var(--secondary-text)]">
                    {newName.length}/50
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="flex-1 sm:flex-none px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all duration-200 flex items-center gap-2 justify-center shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:transform-none cursor-pointer"
                  >
                    <Save size={16} />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1 sm:flex-none px-6 py-3 text-sm font-semibold text-[var(--components-main-color)] bg-[var(--hover-bg)] hover:bg-[var(--active-bg)] border border-[var(--primary-border-color)] hover:border-[var(--primary-border-color)] rounded-xl transition-all duration-200 flex items-center gap-2 justify-center cursor-pointer"
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {message && (
            <div
              className={`p-4 rounded-xl text-sm font-medium border transition-all duration-300 ${
                message.includes("successfully")
                  ? "bg-[var(--success-bg)] text-[var(--success-text)] border-[var(--success-border)]"
                  : "bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]"
              }`}
            >
              <div className="flex items-center gap-2">
                {message.includes("successfully") ? (
                  <div className="w-2 h-2 bg-[var(--success-text)] rounded-full"></div>
                ) : (
                  <div className="w-2 h-2 bg-[var(--danger-text)] rounded-full"></div>
                )}
                {message}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function SettingsClient({ session, projectId }) {
  const [currentTheme, setCurrentTheme] = useState("system");

  useEffect(() => {
    setCurrentTheme(getInitialTheme());
  }, []);

  const handleThemeChange = (newTheme) => {
    setCurrentTheme(newTheme);
    setTheme(newTheme);
  };

  return (
    <div className="bg-[var(--primary-bg)] zoom">
      <header className="bg-[var(--header-bg)] border-b border-[var(--primary-border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[var(--contrast-color)]">
            Settings
          </h1>
        </div>
      </header>

      <main className="max-[500px]:w-[calc(100vw-4rem)] max-w-3xl mx-auto max-sm:px-2 px-4 max-sm:py-4 py-8">
        <div className="space-y-6">
          {/* Profile Settings */}
          <NameChangeSection session={session} />

          {/* Timezone Settings */}
          <TimezoneSelector projectId={projectId} />

          {/* Theme Settings */}
          <div className="bg-[var(--secondary-bg)] rounded-2xl shadow-xl border border-[var(--primary-border-color)]/50 overflow-hidden">
            <div className="appearance-gradient px-6 py-4 border-b border-[var(--primary-border-color)]/25">
              <h2 className="text-xl font-bold text-[var(--contrast-color)] flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Palette
                    size={20}
                    className="text-[var(--appearance-icon)]"
                  />
                </div>
                Appearance
              </h2>
              <p className="text-sm text-[var(--contrast-color)] mt-1">
                Choose how the interface looks
              </p>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)] mb-4">
                  Theme Preference
                </label>
                <ThemeToggle
                  currentTheme={currentTheme}
                  onThemeChange={handleThemeChange}
                />
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="bg-[var(--secondary-bg)] rounded-2xl shadow-xl border border-[var(--primary-border-color)]/50 overflow-hidden">
            <div className="account-gradient px-6 py-4 border-b border-[var(--primary-border-color)]/25">
              <h2 className="text-xl font-bold text-[var(--contrast-color)] flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <LogOut
                    size={20}
                    className="text-red-600 dark:text-red-400"
                  />
                </div>
                Account Actions
              </h2>
              <p className="text-sm text-[var(--contrast-color)] mt-1">
                Log out of your current session
              </p>
            </div>

            <div className="p-6">
              <button
                onClick={() => signOut()}
                className="px-6 py-3 text-sm font-semibold text-[var(--signout-text)] bg-[var(--signout-bg)] hover:bg-[var(--signout-hover)] border border-[var(--signout-border)] hover:border-[var(--signout-border-hover)] rounded-xl transition-all duration-200 flex items-center gap-2 group cursor-pointer"
              >
                <LogOut
                  size={16}
                  className="group-hover:scale-110 transition-transform"
                />
                Sign Out
              </button>
              <p className="text-xs text-[var(--secondary-text)] mt-2">
                You'll be redirected to the sign up page
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
