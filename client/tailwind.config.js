/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'old-rose': '#c78283',
        'misty-rose': '#f3d9dc',
        'dun': '#d7bea8',
        'rosy-brown': '#b49286',
        'eggplant': '#744253',
      },
    },
  },
  plugins: [
    // require('@tailwindcss/line-clamp'),
    // ...
  ],
};
