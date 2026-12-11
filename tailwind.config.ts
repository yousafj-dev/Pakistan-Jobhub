import type { Config } from "tailwindcss";

const config: Config = {
  // Class-based dark mode: the ThemeToggle adds/removes `dark` on <html>.
  // Default is "auto" — follows the device's light/dark setting.
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design direction (from PROJECT-PLAN.md): navy blue + white base,
        // green accent, clean readable job cards.
        navy: {
          50: "#eef4fb",
          100: "#d9e6f5",
          200: "#b3cdea",
          300: "#84add9",
          400: "#4f83bd",
          500: "#2f639c",
          600: "#1d4e80",
          700: "#143d68",
          800: "#0e2d4f",
          900: "#0a2547",
          950: "#061a33",
        },
        accent: {
          50: "#ecfdf3",
          100: "#d1fadf",
          200: "#a6f4c5",
          300: "#6ce9a6",
          400: "#32d583",
          500: "#12b76a",
          600: "#039855",
          700: "#027a48",
          800: "#05603a",
          900: "#054f31",
        },
      },
    },
  },
  plugins: [],
};

export default config;
