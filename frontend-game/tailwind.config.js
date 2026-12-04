/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Game background layers
        'game-bg':      '#080C17',
        'game-surface': '#0F1623',
        'game-panel':   '#141B2D',
        'game-elevated':'#1A2235',
        'game-border':  '#1E2D4A',
        'game-hover':   '#1E2A40',

        // Zone colors
        'zone-body':    '#0A1628',
        'zone-paint':   '#0D1A2A',
        'zone-final':   '#0A1A1A',

        // Status colors
        'status-ok':       '#10B981',
        'status-warning':  '#F59E0B',
        'status-critical': '#EF4444',
        'status-offline':  '#475569',
        'status-repair':   '#3B82F6',

        // Station backgrounds by status
        'tile-ok':       '#0D1F2D',
        'tile-warning':  '#1C1A00',
        'tile-critical': '#1C0000',
        'tile-offline':  '#111827',
        'tile-repair':   '#0A1830',

        // Accent
        'accent':        '#3B82F6',
        'accent-bright': '#60A5FA',
        'accent-glow':   '#93C5FD',

        // Text
        'text-primary':   '#E2E8F0',
        'text-secondary': '#94A3B8',
        'text-muted':     '#475569',
        'text-disabled':  '#2D3748',

        // HUD
        'hud-bg':     '#080C17EE',
        'hud-border': '#1E2D4A',
        'hud-panel':  '#0F162399',

        // Money
        'money-positive': '#10B981',
        'money-negative': '#EF4444',
        'money-neutral':  '#F59E0B',
      },
      fontFamily: {
        display: ['Orbitron', 'monospace'],
        mono:    ['JetBrains Mono', 'Consolas', 'monospace'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-ok':       '0 0 12px 2px rgba(16,185,129,0.4)',
        'glow-warning':  '0 0 12px 2px rgba(245,158,11,0.5)',
        'glow-critical': '0 0 16px 4px rgba(239,68,68,0.6)',
        'glow-repair':   '0 0 12px 2px rgba(59,130,246,0.5)',
        'glow-accent':   '0 0 20px 4px rgba(59,130,246,0.3)',
        'tile':          '0 4px 12px rgba(0,0,0,0.5)',
        'tile-hover':    '0 8px 24px rgba(0,0,0,0.6)',
        'panel':         '0 8px 32px rgba(0,0,0,0.7)',
        'hud':           '0 2px 16px rgba(0,0,0,0.8)',
      },
      backgroundImage: {
        'conveyor': 'repeating-linear-gradient(90deg, #1E293B 0px, #1E293B 18px, #0F172A 18px, #0F172A 36px)',
        'grid-dark': 'linear-gradient(rgba(30,45,74,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(30,45,74,0.15) 1px, transparent 1px)',
        'scanline': 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px)',
      },
      backgroundSize: {
        'conveyor': '36px 100%',
        'grid-dark': '40px 40px',
      },
      animation: {
        'conveyor-move':     'conveyorMove 1s linear infinite',
        'pulse-warning':     'pulseWarning 2s ease-in-out infinite',
        'pulse-critical':    'pulseCritical 0.8s ease-in-out infinite',
        'pulse-repair':      'pulseRepair 1.5s ease-in-out infinite',
        'scan':              'scan 3s linear infinite',
        'float-up':          'floatUp 0.6s ease-out forwards',
        'slide-in-right':    'slideInRight 0.3s ease-out forwards',
        'slide-in-left':     'slideInLeft 0.3s ease-out forwards',
        'fade-in':           'fadeIn 0.4s ease-out forwards',
        'number-tick':       'numberTick 0.2s ease-out',
        'spin-slow':         'spin 3s linear infinite',
      },
      keyframes: {
        conveyorMove: {
          from: { backgroundPosition: '0 0' },
          to:   { backgroundPosition: '36px 0' },
        },
        pulseWarning: {
          '0%, 100%': { boxShadow: '0 0 8px 2px rgba(245,158,11,0.3)' },
          '50%':       { boxShadow: '0 0 16px 4px rgba(245,158,11,0.6)' },
        },
        pulseCritical: {
          '0%, 100%': { boxShadow: '0 0 10px 3px rgba(239,68,68,0.5)' },
          '50%':       { boxShadow: '0 0 24px 8px rgba(239,68,68,0.8)' },
        },
        pulseRepair: {
          '0%, 100%': { boxShadow: '0 0 8px 2px rgba(59,130,246,0.3)' },
          '50%':       { boxShadow: '0 0 16px 4px rgba(59,130,246,0.6)' },
        },
        scan: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        floatUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-24px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        numberTick: {
          '0%':  { transform: 'translateY(-4px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
