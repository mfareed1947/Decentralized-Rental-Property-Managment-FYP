/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: "#976751",
        "brand-dark": "#5f2e20",
        "brand-hover": "#7a5342",
        "brand-light": "#f5ede8",
        "brand-mid": "#c49a82",
        "brand-border": "rgba(151, 103, 81, 0.18)",

        "sidebar-bg": "#16100d",
        "sidebar-text": "#c8a898",
        "sidebar-muted": "rgba(200, 168, 152, 0.45)",

        "surface": "#ffffff",
        "surface-2": "#faf7f5",

        "text-primary": "#1c1210",
        "text-secondary": "#6b5249",
        "text-tertiary": "#a08070",

        "success": "#3b6d11",
        "success-bg": "#eaf3de",
        "warn": "#854f0b",
        "warn-bg": "#faeeda",
        "danger": "#a32d2d",
        "danger-bg": "#fcebeb",
        "info": "#185fa5",
        "info-bg": "#e6f1fb",
      },
      backgroundColor: {
        base: "#f7f4f1",
      },
      fontFamily: {
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "8px",
        lg: "12px",
      },
    },
  },
  plugins: [],
}
