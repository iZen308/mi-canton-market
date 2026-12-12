/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cafe: {
          50: '#faf6f1',
          100: '#f2e8db',
          200: '#e4cfb4',
          600: '#8a5a32',
          700: '#6f4526',
          800: '#4f311c',
        },
        monte: {
          50: '#eef7f1',
          100: '#d5ecdd',
          500: '#2f8a57',
          600: '#237046',
          700: '#1c5a39',
          800: '#16462d',
        },
        teja: {
          500: '#d0643a',
          600: '#b4502b',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
