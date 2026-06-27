/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1B2430",
          light: "#283447",
          deep: "#11161F",
        },
        parchment: {
          DEFAULT: "#FBF7EF",
          dim: "#F1EAD9",
        },
        amber: {
          DEFAULT: "#D97B3F",
          dark: "#B8612B",
        },
        sage: {
          DEFAULT: "#7C9885",
          dark: "#5E7A67",
        },
        rose: {
          DEFAULT: "#C2616B",
          dark: "#A14752",
        },
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        stack: "0 1px 2px rgba(27,36,48,0.08), 0 8px 24px rgba(27,36,48,0.12)",
        card: "2px 4px 0 rgba(27,36,48,0.9)",
      },
    },
  },
  plugins: [],
};
