/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        eth: {
          blue: '#1c7cd5',
          dark: '#0d1117',
          card: '#161b22',
          border: '#30363d',
          green: '#3fb950',
          yellow: '#d29922',
          red: '#f85149',
          purple: '#8b5cf6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
