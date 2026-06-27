export default {
  content: [
    "./index.html",
    "./popup.html",
    "./sidepanel.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0a0a0f',
          secondary: '#111118',
          tertiary: '#1a1a24',
          elevated: '#22222e',
        },
        text: {
          primary: '#f0f0f5',
          secondary: '#8b8b9e',
          tertiary: '#5c5c72',
        },
        primary: {
          DEFAULT: '#6366f1',
          hover: '#818cf8',
          subtle: 'rgba(99, 102, 241, 0.1)',
        },
        context: {
          coding: '#22d3ee',      // cyan
          research: '#a78bfa',    // purple
          shopping: '#f472b6',    // pink
          entertainment: '#fb923c', // orange
          education: '#4ade80',   // green
          productivity: '#60a5fa', // blue
          social: '#e879f9',      // fuchsia
          news: '#fbbf24',        // yellow
          finance: '#34d399',     // emerald
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
