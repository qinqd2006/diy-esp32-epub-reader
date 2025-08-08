/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'grok-bg': '#000000',
        'grok-surface': '#1a1a1a',
        'grok-border': '#333333',
        'grok-text': '#ffffff',
        'grok-text-secondary': '#a0a0a0',
        'grok-accent': '#0084ff',
        'grok-accent-hover': '#0066cc',
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'mono': ['Fira Code', 'Monaco', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'typing': 'typing 1.4s ease-in-out infinite both',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}