/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        black: {
          DEFAULT: '#000000',
          soft: '#08080c',
        },
        navy: {
          DEFAULT: '#0c2460',
          light: '#123080',
          dark: '#050508',
        },
        cream: {
          DEFAULT: '#e4e0d4',
          dark: '#c8c4b8',
        },
        gold: {
          DEFAULT: '#f0c830',
          light: '#ffe054',
          dark: '#d4a810',
        },
        azure: {
          DEFAULT: '#20d4f0',
          light: '#5ce8ff',
          dark: '#0ea8c8',
        },
      },
      fontFamily: {
        display: ['Bebas Neue', 'Rajdhani', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-pattern': 'linear-gradient(180deg, #000000 0%, #0c2460 55%, #000000 100%)',
        'spray-glow': 'radial-gradient(ellipse 90% 70% at 60% 35%, rgba(32,212,240,0.22) 0%, rgba(12,36,96,0.08) 45%, transparent 70%)',
        'spray-glow-gold': 'radial-gradient(ellipse 60% 40% at 30% 60%, rgba(240,200,48,0.08) 0%, transparent 60%)',
        'text-gradient': 'linear-gradient(180deg, #ffe054 0%, #f0c830 45%, #d4a810 100%)',
        'btn-gold': 'linear-gradient(180deg, #ffe054 0%, #f0c830 50%, #d4a810 100%)',
      },
      boxShadow: {
        logo: '0 0 60px rgba(32, 212, 240, 0.4), 0 0 120px rgba(32, 212, 240, 0.15)',
        glow: '0 0 24px rgba(32, 212, 240, 0.45)',
        'glow-gold': '0 0 24px rgba(240, 200, 48, 0.35)',
      },
    },
  },
  plugins: [],
};
