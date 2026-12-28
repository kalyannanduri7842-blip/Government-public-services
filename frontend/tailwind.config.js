/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        civic: {
          primary: '#315B43',
          sage: '#DDEBDD',
          white: '#FFFFFF',
          warm: '#F8F8F2',
          ink: '#26352B',
        },
      },
    },
  },
  plugins: [],
};
