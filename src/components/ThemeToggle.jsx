"use client";

import { useTheme } from "@/context/ThemeContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSun, faMoon } from "@fortawesome/free-solid-svg-icons";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme, mounted } = useTheme();

  // Pre-mount placeholder matching exact size to prevent layout shift
  if (!mounted) {
    return (
      <div
        className={`w-9 h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] opacity-60 ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`relative flex items-center justify-center w-9 h-9 rounded-lg border transition-all duration-200 cursor-pointer select-none group focus:outline-none focus:ring-2 focus:ring-[#E8001D]/40 ${
        isDark
          ? "border-[#2A2A2A] bg-[#1A1A1A] hover:border-[#E8001D] text-[#A0A0A0] hover:text-amber-400"
          : "border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#E8001D] text-[#475569] hover:text-[#E8001D] shadow-sm"
      } ${className}`}
      title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
      aria-label={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
    >
      <FontAwesomeIcon
        icon={isDark ? faSun : faMoon}
        className={`text-sm transition-transform duration-300 transform group-hover:scale-110 ${
          isDark
            ? "text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
            : "text-slate-700"
        }`}
      />
    </button>
  );
}
