/** @type {import('tailwindcss').Config} */
import scrollbarHide from 'tailwind-scrollbar-hide'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // atau 'media' kalau mau ikut setting sistem
  theme: {
    extend: {},
  },
  plugins: [
    scrollbarHide
  ],
};
