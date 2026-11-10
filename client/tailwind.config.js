/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0D1530',
          800: '#131D38',
          700: '#1C294D',
        },
        brand: {
          pink: '#FF3366',
          blue: '#38BDF8',
          green: '#10B981',
        }
      }
    },
  },
  plugins: [],
}