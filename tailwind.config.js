/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'Arial', 'sans-serif'],
        serif: ['Georgia', '"Times New Roman"', 'Cambria', 'serif']
      },
      colors: {
        obsidian: '#0b0e17',
        ink: '#131826',
        amberWarm: '#f59e0b'
      }
    }
  },
  plugins: []
};
