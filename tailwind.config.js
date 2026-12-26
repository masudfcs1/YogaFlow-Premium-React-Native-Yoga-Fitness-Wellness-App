/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#0F2A1E',
          900: '#163B2A',
          800: '#1E4631',
          700: '#285A40',
        },
        sage: {
          700: '#4F6C3E',
          600: '#5E7C4B',
          500: '#6F8E59',
          400: '#8CA677',
          300: '#B5C8A3',
          200: '#D4E3C2',
          150: '#DDE8CE',
          100: '#EBF1E2',
          50: '#F4F7F0',
        },
        cream: {
          card: '#F2EDE4',
          warm: '#F3F2EC',
          canvas: '#F6F7F4',
        },
      },
      borderRadius: {
        card: '24px',
        pill: '999px',
      },
    },
  },
  plugins: [],
};
