/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#14532D',
          light: '#1E6F42',
          soft: '#E6F4EC',
        },
        navy: {
          DEFAULT: '#0F172A',
          muted: '#1E293B',
        },
      },
    },
  },
  plugins: [],
};
