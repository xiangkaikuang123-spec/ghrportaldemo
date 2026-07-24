import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0b0a",
        "ink-soft": "#1c1b18",
        paper: "#faf8f3",
        "paper-dim": "#f2efe6",
        gold: {
          DEFAULT: "#b8963e",
          bright: "#d9b96a",
          dim: "#8a6f2c",
        },
        line: "#e7e1d2",
        muted: "#6f6a5c",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        card: "18px",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(15,13,8,0.15)",
      },
    },
  },
  plugins: [],
};
export default config;
