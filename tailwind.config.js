/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#effcf4", 100: "#d6f6e3", 200: "#b0ebc9", 300: "#7bd9a8", 400: "#41c081",
          500: "#1fa465", 600: "#14854f", 700: "#116a41", 800: "#115435", 900: "#0e452d", 950: "#06271a",
        },
        saffron: { 100: "#fdf0cf", 400: "#f2b233", 500: "#e59f12" },
      },
      fontFamily: {
        sans: ["Figtree", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["'Bricolage Grotesque'", "Figtree", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
