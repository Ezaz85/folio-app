/** @type {import('tailwindcss').Config} */
// Folio — Black & Orange iOS Liquid Glass tokens.
// Layout/spacing/type scale derived from the Stitch exports in /design (layout reference only);
// the old teal/indigo palette and "Hisab" branding are intentionally NOT used.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#070709',
        smoke: '#16161A',
        orange: {
          DEFAULT: '#FF6B00',
          bright: '#FF7A18',
        },
        amber: {
          glow: '#FF9500',
        },
        income: '#22C55E',
        warn: '#FACC15',
        over: '#EF4444',
        wallet: {
          cash: '#22C55E',
          bkash: '#E2136E',
          nagad: '#F7941D',
          bank: '#38BDF8',
        },
        ink: {
          DEFAULT: '#F8FAFC',
          strong: '#FFFFFF',
          muted: '#A1A1AA',
          faint: '#71717A',
        },
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        md: '14px',
        lg: '18px',
        xl: '24px',
        full: '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'page-margin': '20px',
        'card-pad': '20px',
        'nav-clearance': '112px',
      },
      fontFamily: {
        bn: ['"Hind Siliguri"', 'Inter', 'system-ui', 'sans-serif'],
        en: ['Inter', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
        num: ['Inter', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['44px', { lineHeight: '54px', letterSpacing: '-0.3px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '42px', letterSpacing: '-0.2px', fontWeight: '700' }],
        'headline-lg': ['28px', { lineHeight: '38px', letterSpacing: '-0.2px', fontWeight: '700' }],
        'headline-md': ['22px', { lineHeight: '32px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-md': ['14px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['12px', { lineHeight: '18px', letterSpacing: '0.1px', fontWeight: '400' }],
        'label-lg': ['13px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '18px', letterSpacing: '0.1px', fontWeight: '500' }],
      },
      boxShadow: {
        glass: '0 12px 32px -8px rgba(0, 0, 0, 0.55)',
        'glass-lg': '0 16px 40px -12px rgba(0, 0, 0, 0.75)',
        dock: '0 16px 40px -8px rgba(0, 0, 0, 0.8)',
        'glow-orange': '0 0 24px rgba(255, 107, 0, 0.6)',
        'glow-orange-sm': '0 0 12px rgba(255, 107, 0, 0.4)',
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '260ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
      keyframes: {
        'sheet-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'toast-in': {
          from: { opacity: '0', transform: 'translate(-50%, -8px)' },
          to: { opacity: '1', transform: 'translate(-50%, 0)' },
        },
      },
      animation: {
        'sheet-up': 'sheet-up 260ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'fade-in': 'fade-in 200ms ease-out',
        'toast-in': 'toast-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
