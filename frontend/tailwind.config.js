/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        sidebar: "#0B1120",
        primary: "#25ebdb",
        accent: "#3ae4ed",
        surface: "#F8FAFC",
        line: "#E2E8F0",
        ink: "#111827",
        muted: "#648b82",
        brand: {
          50: "#ECFEFF",
          100: "#CFFAFE",
          500: "#25ebdb",
          600: "#16B8C7",
          700: "#0E7490"
        },
        navy: {
          950: "#0B1120"
        }
      },
      boxShadow: {
        soft: "0 12px 30px rgba(15, 23, 42, 0.08)"
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem"
      }
    }
  },
  plugins: []
};
