import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./contexts/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#171218",
        surface: "#211a24",
        raised: "#2a212e",
        accent: "#93c5c8",
        sand: "#e3d3be",
      },
      fontFamily: {
        kumbhSans: [
          "Kumbh Sans",
          "Segoe UI",
          "Microsoft JhengHei",
          "PingFang TC",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 24px 60px -24px rgb(0 0 0 / 0.55)",
        card: "0 16px 40px -20px rgb(0 0 0 / 0.5)",
        glow: "0 0 0 1px rgb(147 197 200 / 0.22), 0 18px 44px -18px rgb(147 197 200 / 0.35)",
        lift: "0 28px 56px -24px rgb(0 0 0 / 0.7), 0 0 0 1px rgb(147 197 200 / 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
