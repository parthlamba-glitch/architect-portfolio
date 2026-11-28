/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F3EEE5',
        primary: '#292A26',
        crimson: '#925039',
        olive: '#62684F',
        stone: '#D8D0C2',
        paper: '#FBF9F5',
        secondary: '#68665F',
      },
      fontFamily: {
        sans: ['Quicksand', 'sans-serif'],
      },
      fontWeight: {
        body: '400',
        light: '300',
        heading: '600',
      },
    },
  },
  plugins: [],
};
