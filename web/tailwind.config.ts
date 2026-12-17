import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-nunito)", "var(--font-telugu)", "system-ui", "sans-serif"],
        telugu: ["var(--font-telugu)", "var(--font-nunito)", "system-ui", "sans-serif"],
      },
      screens: {
        tab: "768px",
        tabland: "1024px",
      },
    },
  },
  plugins: [],
};

export default config;
