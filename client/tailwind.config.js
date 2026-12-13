/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#040208',
          900: '#090612',
          800: '#120B24',
          700: '#1C1236',
        },
        neon: {
          purple: '#9D4EDD',
          violet: '#C77DFF',
          cyan: '#22D3EE',
          pink: '#F472B6',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 25px rgba(157, 78, 221, 0.38)',
        'neon-cyan': '0 0 25px rgba(34, 211, 238, 0.30)',
        glass: '0 8px 32px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
