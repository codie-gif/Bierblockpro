/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        heading: ['DM Sans', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#F8FAFC',
          100: '#F1F5F9',
        },
        safe: {
          bg: '#D1FAE5',
          text: '#059669',
          border: '#6EE7B7',
        },
        caution: {
          bg: '#FEF3C7',
          text: '#D97706',
          border: '#FCD34D',
        },
        danger: {
          bg: '#FEE2E2',
          text: '#DC2626',
          border: '#FCA5A5',
        },
        info: {
          bg: '#DBEAFE',
          text: '#2563EB',
          border: '#93C5FD',
        },
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'bounce-subtle': 'bounce 2s infinite',
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07)',
        'sos': '0 8px 32px rgba(220, 38, 38, 0.4)',
      }
    },
  },
  plugins: [],
}
