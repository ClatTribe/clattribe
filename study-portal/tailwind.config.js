// tailwind.config.js
const {heroui} = require("@heroui/react");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./layouts/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
        accent: ['Poppins', 'sans-serif'],
      },
      backgroundImage: theme => ({
        'gradient-purple': 'linear-gradient(97deg, #0A0A0A 0%, #2B2B2B 100%)',
      }),
      colors: {
        ds: {
          bg:      'var(--c-bg)',
          surface: 'var(--c-surface)',
          muted:   'var(--c-surface-muted)',
          sunken:  'var(--c-surface-sunken)',
          ink:     'var(--c-text-primary)',
          ink2:    'var(--c-text-secondary)',
          ink3:    'var(--c-text-tertiary)',
          brand:   'var(--c-brand-primary)',
          tint:    'var(--c-brand-primary-tint)',
          gold:    'var(--c-brand-gold)',
          'gold-tint': 'var(--c-brand-gold-tint)',
        },
      },
    },
  },
  darkMode: "class",
  plugins: [heroui({
    themes: {
      light: {
        colors: {
          primary: {
            DEFAULT: "#FFCC00",
            foreground: "#0A0A0A",
            50:  '#FFFBE6',
            100: '#FFF6CC',
            200: '#FFEE99',
            300: '#FFE566',
            400: '#FFDB33',
            500: '#FFD11A',
            600: '#FFCC00',
            700: '#CCA300',
            800: '#997A00',
            900: '#665200',
          },
          secondary: {
            DEFAULT: "#0B1F44",
            foreground: "#FFFFFF",
            50:  '#fff7e6',
            100: '#ffeec4',
            200: '#ffe4a1',
            300: '#ffd977',
            400: '#ffcf4d',
            500: '#ffc425',
            600: '#e0a500',
            700: '#b38200',
            800: '#865f00',
            900: '#593b00',
          },
        },
      },
      dark: {
        colors: {
          background: '#050507',
          foreground: '#F4F1EA',
          primary: {
            DEFAULT: "#FFCC00",
            foreground: "#1D1D1F",
            50:  '#3A2703',
            100: '#5C3D05',
            200: '#7F5407',
            300: '#A26C0A',
            400: '#C4840D',
            500: '#E09C1D',
            600: '#F2AC30',
            700: '#FFC15C',
            800: '#FFD68F',
            900: '#FFEBC4',
          },
          secondary: {
            DEFAULT: "#FFB627",
            50:  '#473003',
            100: '#714A03',
            200: '#9A6604',
            300: '#C28107',
            400: '#E89B0F',
            500: '#EFAE2A',
            600: '#F4C155',
            700: '#F8D483',
            800: '#FBE5B0',
            900: '#FDF3DA',
          },
        },
      },
    },
  })],
};
