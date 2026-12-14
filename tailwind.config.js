/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        zeovus: {
          navy: '#071D49',
          blue: '#004C97',
          'blue-dark': '#00356B',
          'blue-deep': '#071D49',
          'blue-mid': '#0066CC',
          'blue-light': '#EBF3FA',
          'sky-accent': '#3898EC',
          brown: '#5F4131',
          'brown-dark': '#473024',
          'brown-light': '#F6F1EE',
          ink: '#071D49',
          slate: '#42526E',
          muted: '#6B778C',
          surface: '#F4F7FB',
          stone: '#F8FAFD',
          border: '#E1E7EF',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"DM Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"DM Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        ui: ['"DM Sans"', '"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      maxWidth: {
        '8xl': '88rem',
      },
    },
  },
  plugins: [],
};
