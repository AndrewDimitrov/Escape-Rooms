"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { Sun, Moon, Monitor } from "lucide-react";
import { getInitialTheme, setTheme } from "@/utils/themeManager";

const ThemeToggle = ({ currentTheme, onThemeChange }) => {
  const themes = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="flex items-center space-x-2 bg-[rgb(var(--component-bg))] rounded-lg p-1">
      {themes.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          onClick={() => onThemeChange(value)}
          className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            currentTheme === value
              ? "bg-[rgb(var(--sidebar-bg))] text-[rgb(var(--text-primary))] shadow-sm"
              : "text-[rgb(var(--text-secondary))] hover:text-[rgb(var(--text-primary))]"
          }`}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}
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
    <div className="min-h-screen bg-[rgb(var(--background))]">
      <Sidebar session={session} />

      <div className="ml-16 lg:ml-64">
        <main className="min-h-screen p-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-[rgb(var(--text-primary))] mb-8">
              Settings
            </h1>

            {/* Theme Settings Card */}
            <div className="bg-[rgb(var(--sidebar-bg))] rounded-lg shadow-sm border border-[rgb(var(--border-color))] mb-6">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-[rgb(var(--text-primary))] mb-4">
                  Appearance
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[rgb(var(--text-primary))] mb-2">
                      Theme Preference
                    </label>
                    <ThemeToggle
                      currentTheme={currentTheme}
                      onThemeChange={handleThemeChange}
                    />
                    <p className="text-sm text-[rgb(var(--text-secondary))] mt-2">
                      Current theme: {currentTheme}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Theme Info Debug Card */}
            <div className="mt-8 p-4 bg-[rgb(var(--component-bg))] border border-[rgb(var(--border-color))] rounded-lg">
              <h4 className="text-sm font-medium text-[rgb(var(--text-primary))] mb-2">
                Theme Information
              </h4>
              <div className="text-sm text-[rgb(var(--text-secondary))]">
                <p>Active theme: {currentTheme}</p>
                <p>
                  System preference:{" "}
                  {window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "dark"
                    : "light"}
                </p>
                <p>
                  First visit status:{" "}
                  {localStorage.getItem("firstVisit") === null
                    ? "First time visitor"
                    : "Returning visitor"}
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
