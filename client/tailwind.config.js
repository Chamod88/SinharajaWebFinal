/** @type {import('tailwindcss').Config} */


export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        "primary": "#f4f4f4",
        "secondary": "#DCC69C",
        "background": "#0F1C02",
        "text": {
          DEFAULT: "#333333",
          light: "#666666"
        }
      },
      fontFamily: {
        primary: ["Cormorant SC", "serif"],
        secondary: ["Montserrat", "sans-serif"]
      },
      boxShadow: {
        'elegant': '0 4px 6px rgba(0, 0, 0, 0.1)',
        'hover': '0 10px 15px rgba(0, 0, 0, 0.2)'
      },
      fontSize: {
        'sm': "0.8rem",
        'base': "0.9rem",
        'xl': "1.125rem",
        "2xl": "1.563rem",
        "3xl": "1.953rem",
        "4xl": "2.441rem",
        "5xl": "3.052rem",
      },
    },
  },
  plugins: [
  ],
}