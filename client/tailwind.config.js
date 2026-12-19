/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172e4d',
        muted: '#66758a',
        paper: '#f7f8fa',
        line: '#e5e9ef',
        findit: { 50: '#eef5fb', 100: '#dceaf6', 600: '#2d628f', 700: '#234f75' },
      },
      boxShadow: { card: '0 8px 28px rgba(26, 44, 66, 0.07)' },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
