/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0066FF',
        success: '#00D084',
        critical: '#FF3B30',
        warning: '#FF9500',
        'text-primary': '#1A1A1A',
        'text-secondary': '#4A5568',
        'text-muted': '#718096',
        'bg-surface': '#FFFFFF',
        'bg-base': '#F5F7FA',
        'border-default': '#E1E4E8',
        'border-light': '#E2E8F0',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
