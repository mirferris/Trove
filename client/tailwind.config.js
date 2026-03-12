/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        haze: {
          50: '#f4f6f7',
          100: '#e3e8eb',
          200: '#c7d1d6',
          300: '#a6b4bc',
          400: '#95A7B3',
          500: '#7a919e',
          600: '#657884',
          700: '#4f5e68',
          800: '#3c474e',
          900: '#2a3236',
        },
        moss: {
          50: '#f2f4f1',
          100: '#e0e4dd',
          200: '#c2c9bc',
          300: '#9da898',
          400: '#6C7A63',
          500: '#5b6853',
          600: '#4a5644',
          700: '#3a4336',
          800: '#2b3228',
          900: '#1d211b',
        },
        sand: '#D4C2AD',
        'slate-muted': '#8E9391',
        smoke: '#E0E0E0',
        driftwood: '#2C2926',
        charcoal: '#333333',
        bone: '#FDFCF5',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
