import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        bg: {
          DEFAULT: "#000000",
          secondary: "#09090b",
        },
        surface: {
          DEFAULT: "rgba(255,255,255,0.04)",
          raised: "rgba(255,255,255,0.06)",
          hover: "rgba(255,255,255,0.08)",
          border: "rgba(255,255,255,0.1)",
        },
        text: {
          primary: "#ffffff",
          secondary: "#a1a1aa",
          muted: "#71717a",
        },
        primary: {
          DEFAULT: "#3b82f6",
          hover: "#2563eb",
          soft: "rgba(59,130,246,0.08)",
          light: "#60a5fa",
        },
        accent: {
          DEFAULT: "#ffffff",
          soft: "rgba(255,255,255,0.04)",
        },
        blue: {
          50: "rgba(59,130,246,0.05)",
          100: "rgba(59,130,246,0.08)",
          200: "rgba(59,130,246,0.15)",
          300: "rgba(59,130,246,0.25)",
          400: "#3b82f6",
          500: "#2563eb",
        },
        purple: {
          DEFAULT: "#3b82f6",
          soft: "rgba(59,130,246,0.08)",
        },
        success: {
          DEFAULT: "#3b82f6",
          soft: "rgba(59,130,246,0.08)",
        },
        warning: {
          DEFAULT: "#F59E0B",
          soft: "rgba(245,158,11,0.08)",
        },
        danger: {
          DEFAULT: "#ef4444",
          soft: "rgba(239,68,68,0.08)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.375rem" }],
        base: ["1rem", { lineHeight: "1.625rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.01em" }],
        "2xl": ["1.875rem", { lineHeight: "2.375rem", letterSpacing: "-0.02em" }],
        "3xl": ["2.25rem", { lineHeight: "2.75rem", letterSpacing: "-0.025em" }],
        "4xl": ["3rem", { lineHeight: "1.2", letterSpacing: "-0.03em" }],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        "2xl": "24px",
        card: "24px",
        pill: "9999px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)",
        raised: "0 4px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
        hover: "0 12px 40px rgba(59,130,246,0.10), 0 2px 6px rgba(0,0,0,0.04)",
        glow: "0 0 0 1px rgba(59,130,246,0.12), 0 8px 32px -8px rgba(59,130,246,0.18)",
        "glow-lg": "0 0 0 1px rgba(59,130,246,0.08), 0 24px 64px -12px rgba(59,130,246,0.22)",
        modal: "0 24px 80px rgba(0,0,0,0.40), 0 8px 32px rgba(0,0,0,0.30)",
        "blue-glow": "0 0 40px rgba(59,130,246,0.12), 0 0 80px rgba(59,130,246,0.04)",
        "blue-card": "0 4px 20px rgba(59,130,246,0.06), 0 1px 3px rgba(0,0,0,0.03)",
        "blue-intense": "0 0 60px rgba(59,130,246,0.10), 0 0 120px rgba(59,130,246,0.03)",
        "blue-deep": "0 8px 40px rgba(59,130,246,0.07), 0 2px 8px rgba(0,0,0,0.03)",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(59,130,246,0.1)" },
          "50%": { boxShadow: "0 0 60px rgba(59,130,246,0.22)" },
        },
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "drift-slow": {
          "0%, 100%": { transform: "translate(0, 0)" },
          "33%": { transform: "translate(25px, -20px)" },
          "66%": { transform: "translate(-12px, 15px)" },
        },
        "spin-ring": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "spin-ring-reverse": {
          "0%": { transform: "rotate(360deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.03)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "morph-blob": {
          "0%, 100%": { borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%" },
          "50%": { borderRadius: "30% 60% 70% 40% / 50% 60% 30% 60%" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg) translateX(100px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(100px) rotate(-360deg)" },
        },
        "orbit-sm": {
          "0%": { transform: "rotate(0deg) translateX(60px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(60px) rotate(-360deg)" },
        },
        "gradient-text": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "ping-large": {
          "75%, 100%": { transform: "scale(2)", opacity: "0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.6" },
          "50%": { transform: "scale(1.2)", opacity: "0.2" },
          "100%": { transform: "scale(0.8)", opacity: "0.6" },
        },
        "accordion-down": {
          "0%": { height: "0" },
          "100%": { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          "0%": { height: "var(--radix-accordion-content-height)" },
          "100%": { height: "0" },
        },
      },
      animation: {
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        "pulse-glow": "pulse-glow 3s ease-in-out infinite",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
        breathe: "breathe 3s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out",
        "fade-in": "fade-in 0.5s ease-out",
        "gradient-shift": "gradient-shift 4s ease infinite",
        "drift-slow": "drift-slow 8s ease-in-out infinite",
        "spin-ring": "spin-ring 6s linear infinite",
        "spin-ring-reverse": "spin-ring-reverse 8s linear infinite",
        "morph-blob": "morph-blob 8s ease-in-out infinite",
        orbit: "orbit 12s linear infinite",
        "orbit-sm": "orbit-sm 8s linear infinite",
        "gradient-text": "gradient-text 4s ease infinite",
        "ping-large": "ping-large 1.5s ease-out infinite",
        "pulse-ring": "pulse-ring 3s ease-in-out infinite",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      backgroundImage: {
        "blue-glow-radial": "radial-gradient(ellipse at center, rgba(59,130,246,0.06) 0%, transparent 60%)",
        "blue-glow-subtle": "radial-gradient(ellipse at 50% 0%, rgba(59,130,246,0.03) 0%, transparent 50%)",
        "blue-mesh": "radial-gradient(circle at 20% 50%, rgba(59,130,246,0.02) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(59,130,246,0.02) 0%, transparent 50%)",
      },
    },
  },
  plugins: [],
};

export default config;
