// Tailwind theme tuned for corporate dashboard style.
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f8fafc",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
        },
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(15 23 42 / 0.08), 0 1px 3px 1px rgb(15 23 42 / 0.08)",
      },
    },
  },
  plugins: [],
};
