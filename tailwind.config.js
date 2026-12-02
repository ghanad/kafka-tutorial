/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
      },
      fontFamily: {
        sans: ['var(--font-family-current)', 'Vazirmatn', 'Tahoma', 'system-ui', 'sans-serif'],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace',
        ],
      },
      borderRadius: {
        control: '0.625rem',
        card: '0.875rem',
        panel: '1.125rem',
        hero: '1.5rem',
      },
      boxShadow: {
        card: '0 1px 2px rgb(15 23 42 / 0.04), 0 12px 32px -24px rgb(15 23 42 / 0.25)',
        popover:
          '0 4px 12px -2px rgb(15 23 42 / 0.08), 0 24px 48px -24px rgb(15 23 42 / 0.28)',
        modal:
          '0 8px 24px -8px rgb(15 23 42 / 0.14), 0 40px 80px -32px rgb(15 23 42 / 0.4)',
        // Backward-compatible alias used by diagrams and explainers.
        soft: '0 1px 2px rgb(15 23 42 / 0.04), 0 12px 32px -24px rgb(15 23 42 / 0.25)',
      },
      backgroundImage: {
        'grid-light':
          'linear-gradient(to right, rgb(99 102 241 / 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgb(99 102 241 / 0.08) 1px, transparent 1px)',
        'grid-dark':
          'linear-gradient(to right, rgb(129 140 248 / 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgb(129 140 248 / 0.08) 1px, transparent 1px)',
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
