/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        green: {
          50: '#F1F5F1',
          100: '#DFE9E2',
          200: '#C2D5C8',
          300: '#98B8A3',
          400: '#6A947A',
          500: '#46755B',
          600: '#2F5B45',
          700: '#1F4736',
          800: '#12392B',
          900: '#0B2E23',
          950: '#062018',
        },
        cream: {
          50: '#FDFCF8',
          100: '#F8F5EE',
          200: '#F1ECE1',
          300: '#E7DFCF',
          400: '#D8CCB6',
        },
        accent: {
          DEFAULT: '#B3262E',
          dark: '#8E1C23',
          light: '#F5E3E2',
        },
        ink: {
          DEFAULT: '#1C2420',
          soft: '#44504A',
          muted: '#6B7670',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 50px -24px rgba(6, 32, 24, 0.28)',
        card: '0 1px 2px rgba(6, 32, 24, 0.04), 0 14px 36px -22px rgba(6, 32, 24, 0.22)',
        lift: '0 24px 60px -28px rgba(6, 32, 24, 0.38)',
      },
      maxWidth: {
        shell: '1480px',
      },
      letterSpacing: {
        eyebrow: '0.18em',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slow-zoom': {
          '0%': { transform: 'scale(1.03)' },
          '100%': { transform: 'scale(1.09)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-y': {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slow-zoom': 'slow-zoom 9s ease-out both',
        marquee: 'marquee 22s linear infinite',
        'marquee-y': 'marquee-y 28s linear infinite',
      },
    },
  },
  plugins: [],
};
