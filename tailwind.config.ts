import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0A0E17",
        panel: "#111826",
        elevated: "#161F30",
        border: "#1F2A3C",
        muted: "#8494AC",
        fg: "#E6ECF5",
        fire: { DEFAULT: "#FF5E3A", soft: "#FF8A5B", amber: "#FFB020" },
        pulse: { DEFAULT: "#2DD4BF", cyan: "#22D3EE" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        fire: "0 0 0 1px rgba(255,94,58,.25), 0 12px 40px -12px rgba(255,94,58,.45)",
        pulse: "0 0 0 1px rgba(45,212,191,.25), 0 12px 40px -12px rgba(45,212,191,.4)",
        panel: "0 24px 60px -24px rgba(0,0,0,.7)",
      },
      keyframes: {
        ekg: { from: { strokeDashoffset: "660" }, to: { strokeDashoffset: "0" } },
        "pulse-glow": {
          "0%,100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".55", transform: "scale(.82)" },
        },
        shimmer: { "100%": { transform: "translateX(200%)" } },
        "bar-pulse": {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(45,212,191,.55)" },
          "50%": { boxShadow: "0 0 0 6px rgba(45,212,191,0)" },
        },
        rise: { from: { opacity: "0", transform: "translateY(10px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        blink: { "0%,100%": { opacity: "1" }, "50%": { opacity: ".2" } },
      },
      animation: {
        ekg: "ekg 3.2s linear infinite",
        "pulse-glow": "pulse-glow 1.4s ease-in-out infinite",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        "bar-pulse": "bar-pulse 1.6s ease-out infinite",
        rise: "rise .5s ease both",
        blink: "blink 1s steps(2) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
