"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useSmoothScroll } from "../Landing/components/ScrollContext";

const STORAGE_KEYS = {
  THEME: "theme",
};

const getInitialTheme = () => {
  if (typeof window === "undefined") return "system";
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  if (savedTheme) return savedTheme;
  return "system";
};

const setTheme = (theme) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const effectiveTheme = theme === "system" ? systemTheme : theme;
  document.documentElement.setAttribute("data-theme", effectiveTheme);

  window.dispatchEvent(
    new CustomEvent("themeChange", { detail: { theme: effectiveTheme } }),
  );

  setTimeout(() => {
    const icons = document.querySelectorAll(".sidebar-icon");
    icons.forEach((icon) => {
      icon.style.transform = "translateZ(0)";
      requestAnimationFrame(() => {
        icon.style.transform = "";
      });
    });
  }, 0);
};

export default function Header({ isLoggedIn = false, isLoading = false }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState("light");
  const timeoutRef = useRef(null);
  const dropdownRef = useRef(null);
  const scrollTo = useSmoothScroll();

  useEffect(() => {
    const theme = getInitialTheme();
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
      .matches
      ? "dark"
      : "light";
    const effectiveTheme = theme === "system" ? systemTheme : theme;
    setCurrentTheme(effectiveTheme);
  }, []);

  useEffect(() => {
    // Defer scroll listener to after initial paint
    const timer = setTimeout(() => {
      const handleScroll = () => {
        setIsScrolled(window.scrollY > 50);
      };

      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsDocsOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const handleDocsMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsDocsOpen(true);
  };

  const handleDocsMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsDocsOpen(false);
    }, 150);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const toggleTheme = () => {
    const newTheme = currentTheme === "light" ? "dark" : "light";
    setTheme(newTheme);
    setCurrentTheme(newTheme);
  };

  return (
    <>
      <header
        className={`fixed z-95 top-5 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl min-[1600px]:max-w-[90rem] rounded-xl transition-all duration-500 bg-[var(--primary-bg)] ${
          isScrolled
            ? "border-[var(--contrast-color)] shadow-lg"
            : "border-[var(--contrast-color)]"
        }`}
        style={{
          boxShadow: isScrolled ? "1px 1px 0px var(--contrast-color)" : "none",
        }}
        id="header"
      >
        <div className="relative flex items-center justify-between py-4 min-[1600px]:py-6 px-6 min-[1600px]:px-8 max-w-7xl min-[1600px]:max-w-[90rem] mx-auto shadow-[0px_-30px_50px_10px_var(--primary-bg)] rounded-xl">
          <div className="absolute inset-0 border border-[var(--primarry-bg)] rounded-xl pointer-events-none"></div>
          {/* Logo */}
          <div className="flex items-center space-x-2 z-50 filter-[var(--logo-filter)]">
            <Image
              src="/GoEscapify.svg"
              alt="GoEscapify Logo"
              width={175}
              height={100}
              className="min-[1600px]:w-[200px] min-[1600px]:h-auto"
            />
          </div>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center space-x-1 mt-0.5 lg:space-x-2 min-[1600px]:space-x-4"
            aria-label="Main navigation"
          >
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("home");
              }}
              className="relative text-[var(--contrast-color)] px-4 py-2 min-[1600px]:px-6 min-[1600px]:py-3 min-[1600px]:text-xl rounded-lg duration-200 hover:bg-[var(--secondary-bg)] font-medium border-2 border-transparent hover:border-[var(--contrast-color)] cursor-pointer"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("features");
              }}
              className="relative text-[var(--contrast-color)] px-4 py-2 min-[1600px]:px-6 min-[1600px]:py-3 min-[1600px]:text-xl rounded-lg duration-200 hover:bg-[var(--secondary-bg)] font-medium border-2 border-transparent hover:border-[var(--contrast-color)] cursor-pointer"
            >
              Features
            </a>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("faq");
              }}
              className="relative text-[var(--contrast-color)] px-4 py-2 min-[1600px]:px-6 min-[1600px]:py-3 min-[1600px]:text-xl rounded-lg duration-200 hover:bg-[var(--secondary-bg)] font-medium border-2 border-transparent hover:border-[var(--contrast-color)] cursor-pointer"
            >
              FAQ
            </a>
            <a
              href="#pricing"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("pricing");
              }}
              className="relative text-[var(--contrast-color)] px-4 py-2 min-[1600px]:px-6 min-[1600px]:py-3 min-[1600px]:text-xl rounded-lg duration-200 hover:bg-[var(--secondary-bg)] font-medium border-2 border-transparent hover:border-[var(--contrast-color)] cursor-pointer"
            >
              Pricing
            </a>
            <a
              href="#support"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("support");
              }}
              className="relative text-[var(--contrast-color)] px-4 py-2 min-[1600px]:px-6 min-[1600px]:py-3 min-[1600px]:text-xl rounded-lg duration-200 hover:bg-[var(--secondary-bg)] font-medium border-2 border-transparent hover:border-[var(--contrast-color)] cursor-pointer"
            >
              Support
            </a>

            {/* Docs Dropdown */}
            <div
              className="relative"
              onMouseEnter={handleDocsMouseEnter}
              onMouseLeave={handleDocsMouseLeave}
              ref={dropdownRef}
            >
              <button
                className="relative text-[var(--contrast-color)] px-4 py-2 min-[1600px]:px-6 min-[1600px]:py-3 min-[1600px]:text-xl rounded-lg duration-200 hover:bg-[var(--secondary-bg)] flex items-center space-x-1 font-medium border-2 border-transparent hover:border-[var(--contrast-color)] cursor-pointer"
                aria-expanded={isDocsOpen}
                aria-haspopup="true"
                onClick={() => (window.location.href = "/docs/getting-started")}
              >
                <span>Docs</span>
                <svg
                  className={`w-4 h-4 min-[1600px]:w-5 min-[1600px]:h-5 ml-1 transition-transform duration-200 ${
                    isDocsOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Dropdown Menu */}
              <div
                className={`absolute top-full left-0 mt-2 w-72 min-[1600px]:w-96 bg-[var(--primary-bg)] rounded-lg border-2 border-[var(--contrast-color)] overflow-hidden transition-all duration-200 ${
                  isDocsOpen
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible -translate-y-2 pointer-events-none"
                }`}
                style={{ boxShadow: "1px 1px 0px var(--contrast-color)" }}
                role="menu"
              >
                <a
                  href="/docs/getting-started"
                  className="flex items-start gap-3 p-4 min-[1600px]:p-6 text-[var(--contrast-color)] transition-all duration-200 hover:bg-[var(--secondary-bg)] group"
                  role="menuitem"
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="w-10 h-10 min-[1600px]:w-12 min-[1600px]:h-12 rounded-lg border-2 border-[var(--contrast-color)] flex items-center justify-center bg-[var(--secondary-bg)] transition-colors duration-200">
                      <svg
                        className="w-5 h-5 min-[1600px]:w-6 min-[1600px]:h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6h16M4 12h16M4 18h16"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="font-bold mb-1 min-[1600px]:text-xl">
                      Getting Started
                    </div>
                    <div className="text-sm min-[1600px]:text-base text-[var(--secondary-text)] leading-relaxed">
                      How to get started
                    </div>
                  </div>
                </a>
                <a
                  href="/docs/integrations"
                  className="flex items-start gap-3 p-4 min-[1600px]:p-6 text-[var(--contrast-color)] transition-all duration-200 hover:bg-[var(--secondary-bg)] border-b-2 border-[var(--primary-border-color)] group"
                  role="menuitem"
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="w-10 h-10 min-[1600px]:w-12 min-[1600px]:h-12 rounded-lg border-2 border-[var(--contrast-color)] flex items-center justify-center bg-[var(--secondary-bg)] transition-colors duration-200">
                      <svg
                        className="w-6 h-6 min-[1600px]:w-7 min-[1600px]:h-7"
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
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="font-bold mb-1 text-[var(--contrast-color)] min-[1600px]:text-xl">
                      Integrations
                    </div>
                    <div className="text-sm min-[1600px]:text-base text-[var(--secondary-text)] leading-relaxed">
                      Available booking systems
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </nav>

          {/* Right side - Theme Toggle and CTA */}
          <div className="hidden lg:flex items-center gap-3 min-[1600px]:gap-4">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2.5 min-[1600px]:p-3.5 rounded-lg border-2 border-[var(--contrast-color)] bg-[var(--primary-bg)] hover:bg-[var(--secondary-bg)] hover:translate-x-[3px] hover:translate-y-[3px] hover:!shadow-none transition-all duration-200 cursor-pointer"
              style={{ boxShadow: "3px 3px 0px var(--contrast-color)" }}
              aria-label="Toggle theme"
            >
              {currentTheme === "light" ? (
                <svg
                  className="w-6 h-6 min-[1600px]:w-7 min-[1600px]:h-7"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6 min-[1600px]:w-7 min-[1600px]:h-7"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              )}
            </button>

            {/* Call To Action Button */}
            <a
              href={isLoggedIn ? "/dashboard" : "/signup"}
              className={`relative group flex justify-center items-center px-6 py-2.5 min-[1600px]:px-8 min-[1600px]:py-3.5 min-[1600px]:text-xl bg-[var(--contrast-color)] text-[var(--primary-bg)] font-bold rounded-lg transition-all duration-300 hover:translate-x-[3px] hover:translate-y-[3px] hover:!shadow-none border-2 border-[var(--contrast-color)] overflow-hidden ${
                isLoading ? "pointer-events-none" : ""
              }`}
              style={{ boxShadow: "3px 3px 0px var(--contrast-color)" }}
              aria-label={
                isLoggedIn ? "Go to dashboard" : "Sign up for account"
              }
            >
              {isLoading && (
                <div className="absolute inset-0 bg-[var(--contrast-color)] flex items-center justify-center">
                  <svg
                    className="animate-spin h-5 w-5 min-[1600px]:h-6 min-[1600px]:w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-label="Loading"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                </div>
              )}

              <span className={`relative z-10 ${isLoading ? "opacity-0" : ""}`}>
                {isLoggedIn ? "Dashboard" : "Sign Up"}
              </span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden relative z-50 p-2 text-[var(--contrast-color)] border-2 border-[var(--contrast-color)] rounded-lg hover:bg-[var(--secondary-bg)] cursor-pointer"
            onClick={toggleMobileMenu}
            aria-label="Toggle mobile menu"
            aria-expanded={isMobileMenuOpen}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
        {/* Mobile Menu */}
        <div
          className={`lg:hidden fixed top-[90px] left-4 right-4 bg-[var(--primary-bg)] rounded-xl border-2 border-[var(--contrast-color)] 
          overflow-y-auto transition-all duration-300 z-50 ${
            isMobileMenuOpen
              ? "opacity-100 visible translate-y-0"
              : "opacity-0 invisible -translate-y-4 max-h-0"
          }`}
          style={{
            boxShadow: isMobileMenuOpen
              ? "3px 3px 0px var(--contrast-color)"
              : "none",
            maxHeight: isMobileMenuOpen ? "calc(100vh - 130px)" : "0",
          }}
        >
          <nav className="py-1" aria-label="Mobile navigation">
            <a
              href="#home"
              className="block px-6 py-3 text-[var(--contrast-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200 font-medium border-b border-[var(--primary-border-color)]"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                scrollTo("home");
              }}
            >
              Home
            </a>

            <a
              href="#features"
              className="block px-6 py-3 text-[var(--contrast-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200 font-medium border-b border-[var(--primary-border-color)]"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                scrollTo("features");
              }}
            >
              Features
            </a>

            <a
              href="#faq"
              className="block px-6 py-3 text-[var(--contrast-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200 font-medium border-b border-[var(--primary-border-color)]"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                scrollTo("faq");
              }}
            >
              FAQ
            </a>

            <a
              href="#pricing"
              className="block px-6 py-3 text-[var(--contrast-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200 font-medium border-b border-[var(--primary-border-color)]"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                scrollTo("pricing");
              }}
            >
              Pricing
            </a>

            <a
              href="#support"
              className="block px-6 py-3 text-[var(--contrast-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200 font-medium border-b border-[var(--primary-border-color)]"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                scrollTo("support");
              }}
            >
              Support
            </a>

            {/* Mobile Docs Section */}
            <div className="mt-2 pt-2">
              <div className="flex items-center">
                <div className="w-[16px] border-t-2 border-[var(--primary-border-color)]"></div>
                <span className="px-2 text-xs font-bold text-[var(--secondary-text)] uppercase tracking-wider whitespace-nowrap">
                  Docs
                </span>
                <div className="flex-1 border-t-2 border-[var(--primary-border-color)]"></div>
              </div>
              <a
                href="/docs/getting-started"
                className="block px-6 py-3 text-[var(--contrast-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200 border-b border-[var(--primary-border-color)]"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="font-bold">Getting Started</div>
                <div className="text-sm text-[var(--secondary-text)]">
                  How to get started
                </div>
              </a>
              <a
                href="/docs/integrations"
                className="block px-6 py-3 text-[var(--contrast-color)] hover:bg-[var(--secondary-bg)] transition-all duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="font-bold">Integrations</div>
                <div className="text-sm text-[var(--secondary-text)]">
                  Available booking systems
                </div>
              </a>
            </div>

            {/* Mobile Theme Toggle */}
            <div className="px-6 py-4 border-t-2 border-[var(--primary-border-color)] mt-2">
              <button
                onClick={toggleTheme}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 border-2 border-[var(--contrast-color)] bg-[var(--primary-bg)] text-[var(--contrast-color)] hover:translate-x-[3px] hover:translate-y-[3px] hover:!shadow-none font-bold rounded-lg transition-tranform duration-200 cursor-pointer"
                style={{ boxShadow: "3px 3px 0px var(--contrast-color)" }}
              >
                {currentTheme === "light" ? (
                  <>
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
                        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                      />
                    </svg>
                    <span>Dark Mode</span>
                  </>
                ) : (
                  <>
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
                        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                    <span>Light Mode</span>
                  </>
                )}
              </button>
            </div>

            {/* Mobile Call To Action */}
            <div className="px-6 py-4 border-t-2 border-[var(--primary-border-color)]">
              <a
                href={isLoggedIn ? "/dashboard" : "/signup"}
                className={`block text-center px-6 py-3 bg-[var(--contrast-color)] text-[var(--primary-bg)] hover:translate-x-[3px] hover:translate-y-[3px] hover:!shadow-none font-bold rounded-lg transition-all duration-300 border-2 border-[var(--contrast-color)] ${
                  isLoading ? "opacity-50 pointer-events-none" : ""
                }`}
                style={{ boxShadow: "3px 3px 0px var(--contrast-color)" }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin h-5 w-5 mr-2"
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
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Loading...
                  </span>
                ) : (
                  <span>{isLoggedIn ? "Dashboard" : "Sign Up"}</span>
                )}
              </a>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
