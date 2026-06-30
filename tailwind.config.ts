import type { Config } from "tailwindcss";

const indigo = {
  50: "#eef2ff", 100: "#e0e7ff", 200: "#c7d2fe", 300: "#a5b4fc", 400: "#818cf8", 500: "#6366f1", 600: "#4f46e5", 700: "#4338ca", 800: "#3730a3", 900: "#312e81", 950: "#1e1b4b",
};

const violet = {
  50: "#f5f3ff", 100: "#ede9fe", 200: "#ddd6fe", 300: "#c4b5fd", 400: "#a78bfa", 500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9", 800: "#5b21b6", 900: "#4c1d95", 950: "#2e1065",
};

const blue = {
  50: "#eff6ff", 100: "#dbeafe", 200: "#bfdbfe", 300: "#93c5fd", 400: "#60a5fa", 500: "#3b82f6", 600: "#2563eb", 700: "#1d4ed8", 800: "#1e40af", 900: "#1e3a8a", 950: "#172554",
};

const sky = {
  50: "#f0f9ff", 100: "#e0f2fe", 200: "#bae6fd", 300: "#7dd3fc", 400: "#38bdf8", 500: "#0ea5e9", 600: "#0284c7", 700: "#0369a1", 800: "#075985", 900: "#0c4a6e", 950: "#082f49",
};

const cyan = {
  50: "#ecfeff", 100: "#cffafe", 200: "#a5f3fc", 300: "#67e8f9", 400: "#22d3ee", 500: "#06b6d4", 600: "#0891b2", 700: "#0e7490", 800: "#155e75", 900: "#164e63", 950: "#083344",
};

const purple = {
  50: "#faf5ff", 100: "#f3e8ff", 200: "#e9d5ff", 300: "#d8b4fe", 400: "#c084fc", 500: "#a855f7", 600: "#9333ea", 700: "#7e22ce", 800: "#6b21a8", 900: "#581c87", 950: "#3b0764",
};

const emerald = {
  50: "#ecfdf5", 100: "#d1fae5", 200: "#a7f3d0", 300: "#6ee7b7", 400: "#34d399", 500: "#10b981", 600: "#059669", 700: "#047857", 800: "#065f46", 900: "#064e3b", 950: "#022c22",
};

const amber = {
  50: "#fffbeb", 100: "#fef3c7", 200: "#fde68a", 300: "#fcd34d", 400: "#fbbf24", 500: "#f59e0b", 600: "#d97706", 700: "#b45309", 800: "#92400e", 900: "#78350f", 950: "#451a03",
};

const rose = {
  50: "#fff1f2", 100: "#ffe4e6", 200: "#fecdd3", 300: "#fda4af", 400: "#fb7185", 500: "#f43f5e", 600: "#e11d48", 700: "#be123c", 800: "#9f1239", 900: "#881337", 950: "#4c0519",
};

const slate = {
  50: "#fafafa", 100: "#f4f4f5", 200: "#e4e4e7", 300: "#d4d4d8", 400: "#a3a3a3", 500: "#737373", 600: "#525252", 700: "#3f3f46", 800: "#27272a", 900: "#18181b", 950: "#09090b",
};

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0e0e0e",
        foreground: "#f5f5f5",
        graphite: "#0e0e0e",
        graphite2: "#181818",
        card: {
          DEFAULT: "#181818",
          foreground: "#f5f5f5",
        },
        surface: {
          lowest: "#0e0e0e",
          low: "#181818",
          medium: "#242424",
          high: "#303030",
          bright: "#343434",
        },
        border: {
          DEFAULT: "#343434",
          subtle: "#343434",
          strong: "#4a4a4a",
        },
        content: {
          primary: "#f5f5f5",
          secondary: "#d4d4d4",
          muted: "#b8b8b8",
          subtle: "#a3a3a3",
          disabled: "#737373",
        },
        text: {
          primary: "#f5f5f5",
          secondary: "#d4d4d4",
          muted: "#b8b8b8",
          subtle: "#a3a3a3",
          disabled: "#737373",
        },
        accent: {
          primary: "#6366f1",
          positive: "#10b981",
          attention: "#f59e0b",
          hot: "#f43f5e",
          info: "#38bdf8",
          neutral: "#a3a3a3",
        },
        primary: {
          DEFAULT: "#6366f1",
          foreground: "#ffffff",
        },
        success: "#10b981",
        warning: "#f59e0b",
        error: "#ef4444",
        indigo,
        violet,
        purple,
        blue,
        sky,
        cyan,
        emerald,
        green: emerald,
        amber,
        yellow: amber,
        rose,
        red: {
          50: "#fef2f2", 100: "#fee2e2", 200: "#fecaca", 300: "#fca5a5", 400: "#f87171", 500: "#ef4444", 600: "#dc2626", 700: "#b91c1c", 800: "#991b1b", 900: "#7f1d1d", 950: "#450a0a",
        },
        slate,
        techGreen: "#10b981",
        purpleTech: "#6366f1",
        mutedText: "#b8b8b8",
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "0.875rem", letterSpacing: "0.02em" }],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
        "3xl": "1.5rem",
      },
      boxShadow: {
        premium: "0 4px 20px -2px rgba(0, 0, 0, 0.45)",
        glow: "0 0 20px rgba(99, 102, 241, 0.14)",
        "glow-sm": "0 0 16px rgba(99, 102, 241, 0.10)",
        "glow-lg": "0 0 44px rgba(99, 102, 241, 0.14)",
        card: "0 4px 20px -2px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.045) inset",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #818cf8, #6366f1)",
        "gradient-primary-subtle": "linear-gradient(135deg, rgba(99,102,241,0.14), rgba(255,255,255,0.035))",
      },
      animation: {
        "status-pulse": "statusPulse 2s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
        "fade-up": "fadeSlideUp 0.4s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
