import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        chat: {
          bg: "#0b141a",
          panel: "#111b21",
          panelLight: "#202c33",
          bubbleOut: "#005c4b",
          bubbleIn: "#202c33",
          accent: "#00a884",
          border: "#2a3942",
          muted: "#8696a0",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
