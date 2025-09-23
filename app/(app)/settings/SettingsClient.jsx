"use client";

import { useState, useEffect } from "react";
import {
  Sun,
  Moon,
  Monitor,
  User,
  Save,
  X,
  Settings,
  LogOut,
  Palette,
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
          Manage your display name and profile settings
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
                    className="flex-1 sm:flex-none px-6 py-3 text-sm font-semibold text-[var(--contrast-color)] bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all duration-200 flex items-center gap-2 justify-center shadow-md hover:shadow-lg transform hover:scale-[1.02] disabled:transform-none cursor-pointer"
                  >
                    <Save size={16} />
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1 sm:flex-none px-6 py-3 text-sm font-semibold text-[var(--secondary-text)] bg-[var(--hover-bg)] hover:bg-[var(--active-bg)] border border-[var(--primary-border-color)] hover:border-[var(--primary-border-color)] rounded-xl transition-all duration-200 flex items-center gap-2 justify-center cursor-pointer"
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

export default function SettingsClient({ session }) {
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
          {" "}
          {/* Profile Settings */}
          <NameChangeSection session={session} />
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
                Choose how the interface looks and feels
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
                Manage your account and session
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
