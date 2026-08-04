/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#FFF6F9',
          100: '#FFE8F0',
          200: '#FFD1E0',
          300: '#FFB8CE',
          400: '#FF9EBE',
          500: '#F57AA4',
          600: '#E0608F',
          700: '#BD4A74',
          800: '#98385B',
          900: '#712943',
        },
        secondary: {
          50: '#F5F6FF',
          100: '#EBEAFE',
          200: '#DDD9FD',
          300: '#C7C2F8',
          400: '#AFA8EE',
          500: '#9189E1',
          600: '#766DCD',
          700: '#5C54AD',
          800: '#423C87',
          900: '#2C285C',
        },
        accent: {
          50: '#F5F7FA',
          100: '#E9EEF5',
          200: '#CBD5E1',
          300: '#A8B4C7',
          400: '#7B8FA8',
          500: '#5C6B87',
          600: '#45536D',
          700: '#303B4F',
          800: '#1F2634',
          900: '#111726',
        },
        mint: {
          50: '#F0FFF8',
          100: '#DDF7ED',
          200: '#B9F0D9',
          300: '#8FE4C1',
          400: '#66D7A9',
          500: '#3FC894',
          600: '#2BA97B',
          700: '#1F8762',
          800: '#16664B',
          900: '#0E4534',
        },
        honey: {
          50: '#FFF9F0',
          100: '#FFEFD9',
          200: '#FFD9AD',
          300: '#FFC180',
          400: '#FFA957',
          500: '#F38C2E',
          600: '#D8721F',
          700: '#B35717',
          800: '#8C4111',
          900: '#622C0B',
        },
        sky: {
          50: '#F2FAFF',
          100: '#E0F1FF',
          200: '#BFE4FF',
          300: '#9AD4FF',
          400: '#72C1FF',
          500: '#4AA7F5',
          600: '#2F86D6',
          700: '#2266AB',
          800: '#18487B',
          900: '#0E2E50',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'bounce-gentle': 'bounceGentle 2s infinite',
        'pulse-soft': 'pulseSoft 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'medium': '0 4px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        'large': '0 10px 40px -10px rgba(0, 0, 0, 0.1), 0 2px 10px -2px rgba(0, 0, 0, 0.04)',
        'glow': '0 0 20px rgba(248, 205, 218, 0.3)',
        'glow-blue': '0 0 20px rgba(31, 200, 219, 0.3)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}

