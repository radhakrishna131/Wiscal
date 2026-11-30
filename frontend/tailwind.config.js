/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        teal: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E', // Primary Deep Teal
          800: '#115E59',
          900: '#134E4A',
          950: '#042F2E',
        },
        mint: {
          50: '#F2FBF9',
          100: '#E6F8F4',
          200: '#CCFBF1',
          300: '#99F6E4',
          500: '#14B8A6',
        },
        slate: {
          850: '#151E2E',
          950: '#0B0F19'
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Noto Sans"',
          '"Noto Sans Telugu"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Tamil"',
          '"Noto Sans Kannada"',
          '"Noto Sans Malayalam"',
          'sans-serif'
        ]
      }
    },
  },
  plugins: [],
}
