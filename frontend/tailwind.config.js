/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#102a2d',
        mist: '#f2f8f7',
        teal: {
          50: '#eefbf8',
          100: '#d5f5ee',
          500: '#159889',
          600: '#0f7c71',
          700: '#0f625b',
          900: '#123f3c'
        }
      },
      boxShadow: {
        card: '0 10px 35px rgba(16, 42, 45, 0.07)'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};

