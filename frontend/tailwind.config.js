/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F1F8F4',
          100: '#E5F2E9',
          200: '#C5E1CF',
          500: '#23845A',
          600: '#1C6B4B',
          700: '#174D3A',
          800: '#123D2E',
          900: '#0D2E22'
        },
        mint: '#E5F2E9',
        amber: {
          warm: '#F2A541',
          soft: '#FEF5E7',
          dark: '#C97B18'
        },
        ivory: '#F8F7F2',
        charcoal: '#263238',
        brandSuccess: '#23845A'
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans Bengali"', 'system-ui', '-apple-system', 'sans-serif']
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(23, 77, 58, 0.08)',
        card: '0 2px 10px -1px rgba(38, 50, 56, 0.06)'
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem'
      }
    }
  },
  plugins: []
};
