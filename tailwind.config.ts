import type { Config } from 'tailwindcss';

const token = (name: string) => `var(--if-${name})`;

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        desk: token('desk'),
        panel: token('panel'),
        'panel-muted': token('panel-muted'),
        ink: token('ink'),
        'ink-muted': token('ink-muted'),
        hairline: token('hairline'),
        'desk-line': token('desk-line'),
        ultramarine: token('ultramarine'),
        'ultramarine-strong': token('ultramarine-strong'),
        focus: token('focus'),
        paid: token('paid'),
        'paid-soft': token('paid-soft'),
        overdue: token('overdue'),
        'overdue-soft': token('overdue-soft'),
        tint: token('tint'),
        'ultramarine-soft': token('ultramarine-soft'),
      },
      fontFamily: {
        sans: ['var(--font-hanken)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        control: '8px',
        panel: '10px',
        dialog: '16px',
        sheet: '20px',
      },
      boxShadow: {
        paper: 'var(--if-paper-shadow)',
        'paper-dark': 'var(--if-paper-shadow-dark)',
        dialog: 'var(--if-dialog-shadow)',
        toast: 'var(--if-toast-shadow)',
      },
      transitionDuration: {
        fast: '120ms',
        base: '180ms',
      },
      keyframes: {
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'sheet-in': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'drawer-left': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'drawer-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        'toast-in': 'toast-in 180ms ease-out',
        'sheet-in': 'sheet-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'fade-in': 'fade-in 150ms ease-out',
        'drawer-left': 'drawer-left 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'drawer-right': 'drawer-right 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
