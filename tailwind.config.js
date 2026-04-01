/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0b0c0f',
          secondary: '#13151a',
          tertiary: '#1c1f27',
        },
        accent: {
          primary: '#6c63ff',
          light: '#a78bfa',
        },
        highlight: '#38e8c5',
      },
      fontFamily: {
        serif: ['DM Serif Display', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
