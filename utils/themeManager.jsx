export const STORAGE_KEYS = {
  THEME: "theme",
  FIRST_VISIT: "firstVisit",
};

export const getInitialTheme = () => {
  if (typeof window === "undefined") return "system";

  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  if (savedTheme) return savedTheme;

  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  localStorage.setItem(STORAGE_KEYS.THEME, "system");

  return "system";
};

export const setTheme = (theme) => {
  if (typeof window === "undefined") return;

  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const effectiveTheme = theme === "system" ? systemTheme : theme;

  document.documentElement.setAttribute("data-theme", effectiveTheme);

  // Force immediate icon updates
  setTimeout(() => {
    const icons = document.querySelectorAll(".sidebar-icon");
    icons.forEach((icon) => {
      // Force style recalculation
      icon.style.transform = "translateZ(0)";
      requestAnimationFrame(() => {
        icon.style.transform = "";
      });
    });
  }, 0);
};

export const checkFirstVisit = () => {
  if (typeof window === "undefined") return false;

  const isFirstVisit = localStorage.getItem(STORAGE_KEYS.FIRST_VISIT) === null;
  if (isFirstVisit) {
    localStorage.setItem(STORAGE_KEYS.FIRST_VISIT, "false");
  }
  return isFirstVisit;
};

export const initializeTheme = () => {
  const theme = getInitialTheme();
  const isFirstVisit = checkFirstVisit();
  setTheme(theme);
  return { theme, isFirstVisit };
};
