import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forge: {
          bg:       '#0a0a0f',
          surface:  '#12121a',
          border:   '#1e1e2e',
          accent:   '#e84142',
          green:    '#00ff88',
          amber:    '#f5a623',
          muted:    '#4a4a6a',
          text:     '#c8c8e8',
        }
      },
      fontFamily: {
        mono:  ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans:  ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
