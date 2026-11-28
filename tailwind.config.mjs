/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bgPrimary: "var(--bg-primary)",
        bgSecondary: "var(--bg-secondary)",
        bgElevated: "var(--bg-elevated)",
        textPrimary: "var(--text-primary)",
        textSecondary: "var(--text-secondary)",
        textMuted: "var(--text-muted)",
        brandRed: "var(--brand-red)",
        brandRedHover: "var(--brand-red-hover)",
        borderColor: "var(--border-color)",
        accentBlue: "var(--accent-blue)",
        successGreen: "var(--success)",
        warningOrange: "var(--warning)",
        // Legacy aliases (keep for backward compat)
        textBgPrimary: "var(--border-color)",
        textBgPrimaryHv: "var(--brand-red)",
        footerBg: "var(--bg-primary)",
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        grotesk: ["Space Grotesk", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "pulse-red": "pulseRed 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseRed: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(232, 0, 29, 0)" },
          "50%": { boxShadow: "0 0 20px 4px rgba(232, 0, 29, 0.3)" },
        },
      },
    },
  },
  plugins: [],
};
