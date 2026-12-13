/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        sand: {
          50: '#FAF6F0',
          100: '#F3ECE1',
          200: '#E7DAC7',
          300: '#D4BEA1',
        },
        obsidian: {
          800: '#2E2521',
          850: '#271F1B',
          900: '#211B18',
          950: '#161210',
        },
        ink: {
          500: '#6D6159',
          700: '#423833',
          900: '#1F1A17',
        },
        terracotta: {
          500: '#E8714E',
          600: '#D95D39',
          700: '#B84727',
        },
        coastal: {
          400: '#45A2B5',
          600: '#1E6B7B',
          700: '#165360',
        },
        saffron: {
          400: '#EBB152',
          500: '#E09F3E',
          600: '#C48322',
        },
      },
      boxShadow: {
        warm: '0 14px 36px -14px rgba(31, 26, 23, 0.14)',
        'warm-dark': '0 18px 42px -14px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};
