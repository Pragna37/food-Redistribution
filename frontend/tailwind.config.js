/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        cream: "#f7f2e9",
        bark: "#19231d",
        ember: "#e25a2c",
        leaf: "#5b8c5a",
        basil: "#2f8f5b",
        saffron: "#e6a23a",
        sand: "#f3efe7",
      },

      boxShadow: {
        soft: "0 18px 40px rgba(25,35,29,.08)",
      },

      fontFamily: {
        display: ["Inter", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
    },
  },

  plugins: [],
};