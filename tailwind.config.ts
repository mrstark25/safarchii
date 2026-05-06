import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Fraunces", "Cormorant Garamond", "serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        bone: {
          DEFAULT: "oklch(98.5% 0.008 85)",
          warm: "oklch(96% 0.018 80)",
        },
        ink: {
          DEFAULT: "oklch(18% 0.02 280)",
          soft: "oklch(38% 0.025 280)",
          muted: "oklch(58% 0.018 280)",
        },
        hairline: "oklch(88% 0.01 280)",
        surface: {
          DEFAULT: "oklch(100% 0 0)",
          raised: "oklch(99.5% 0.005 85)",
        },
        saffron: "oklch(74% 0.17 60)",
        plum: "oklch(32% 0.12 340)",
        crimson: "oklch(58% 0.2 18)",
        teal: "oklch(56% 0.11 190)",
        jade: "oklch(62% 0.13 160)",
      },
      letterSpacing: {
        tightest: "-0.04em",
        tighter: "-0.02em",
      },
      boxShadow: {
        soft: "0 1px 2px oklch(20% 0.03 280 / 0.06), 0 2px 8px oklch(20% 0.03 280 / 0.04)",
        raised: "0 4px 14px oklch(20% 0.03 280 / 0.08), 0 12px 32px oklch(20% 0.03 280 / 0.06)",
        floating: "0 12px 40px oklch(20% 0.03 280 / 0.14), 0 32px 64px oklch(20% 0.03 280 / 0.08)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        pulse: {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.15)", opacity: "0.8" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 50%" },
          "100%": { backgroundPosition: "-200% 50%" },
        },
        drift: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(-3%, 2%) scale(1.05)" },
        },
      },
      animation: {
        pulse: "pulse 2.4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite",
        rise: "rise 500ms cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 8s linear infinite",
        drift: "drift 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
