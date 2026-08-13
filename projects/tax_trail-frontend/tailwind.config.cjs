/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        darkBg: '#0a0f1d',
        cardBg: 'rgba(17, 24, 39, 0.7)',
        glowColor: '#14b8a6',
      },
      boxShadow: {
        'glow-teal': '0 0 15px rgba(20, 184, 166, 0.5)',
      }
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: ["light", "dark"],
  },
}
