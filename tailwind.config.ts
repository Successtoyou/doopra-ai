import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // โทนสีทอง น้ำตาล ครีม ดำ
        gold: {
          DEFAULT: "#C9A24B",
          light: "#E5C77E",
          dark: "#9C7A2E",
        },
        cream: "#F7F1E3",
        sacred: {
          brown: "#3B2A1A",
          dark: "#1A120B",
          black: "#0D0906",
        },
      },
      fontFamily: {
        thai: ["var(--font-thai)", "sans-serif"],
      },
      boxShadow: {
        gold: "0 10px 40px -10px rgba(201, 162, 75, 0.45)",
        "gold-lg": "0 20px 60px -15px rgba(201, 162, 75, 0.55)",
      },
      backgroundImage: {
        "premium-gradient":
          "radial-gradient(circle at 20% 0%, #3B2A1A 0%, #1A120B 45%, #0D0906 100%)",
        "gold-gradient": "linear-gradient(135deg, #E5C77E 0%, #C9A24B 50%, #9C7A2E 100%)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.6s ease-out forwards",
        "fade-in": "fade-in 0.5s ease-out forwards",
        shimmer: "shimmer 2s linear infinite",
        "pulse-soft": "pulse-soft 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
