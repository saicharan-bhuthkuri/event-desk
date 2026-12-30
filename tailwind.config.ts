import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#FFFFFF',
          surface: '#F8F5FF',
          border: '#EDE9FE',
          heading: '#280659',
          body: '#4B3F6B',
          primary: '#7B2CBF',
          violet: '#4A148C',
          lavender: '#A855F7',
          magenta: '#EC4899',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #4A148C 0%, #7B2CBF 45%, #A855F7 75%, #EC4899 100%)',
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(40, 6, 89, 0.06), 0 1px 4px -1px rgba(40, 6, 89, 0.04)',
        elevated: '0 20px 50px -12px rgba(74, 20, 140, 0.16), 0 4px 12px -2px rgba(40, 6, 89, 0.06)',
        glow: '0 10px 30px -6px rgba(123, 44, 191, 0.35)',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
