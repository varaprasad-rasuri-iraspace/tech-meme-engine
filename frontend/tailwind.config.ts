import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        cyber: {
          green: "#00ff9d",
          cyan: "#00d4ff",
          purple: "#bc13fe",
          muted: "#2a2a2a",
          border: "#333333",
        },
      },
      fontFamily: {
        mono: ["var(--font-mono)"],
        sans: ["var(--font-sans)"],
      },
      boxShadow: {
        "neon-green": "0 0 15px rgba(0, 255, 157, 0.4)",
        "neon-cyan": "0 0 15px rgba(0, 212, 255, 0.4)",
      },
    },
  },
  plugins: [],
};
export default config;
