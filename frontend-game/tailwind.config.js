/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark warm industrial backgrounds
        'game-bg':       '#141008',
        'game-surface':  '#1C1612',
        'game-panel':    '#221E16',
        'game-elevated': '#2A2418',
        'game-border':   '#3D3425',
        'game-hover':    '#322A1C',

        // Zone tones
        'zone-body':     '#0E1A28',
        'zone-paint':    '#160E28',
        'zone-final':    '#0E2016',

        // Accent — amber/gold
        'accent':        '#C87A18',
        'accent-bright': '#E6A020',
        'accent-glow':   '#F0C040',

        // Status colors
        'status-ok':       '#22C55E',
        'status-warning':  '#F59E0B',
        'status-critical': '#EF4444',
        'status-offline':  '#475569',
        'status-repair':   '#3B82F6',

        // Station status tile backgrounds (warm tones)
        'tile-ok':       '#0E1A10',
        'tile-warning':  '#1C1600',
        'tile-critical': '#1C0808',
        'tile-offline':  '#141210',
        'tile-repair':   '#0A1430',

        // Text — warm cream tones
        'text-primary':   '#F0E8D0',
        'text-secondary': '#B4A882',
        'text-muted':     '#6B5F42',
        'text-disabled':  '#3D3425',

        // Factory floor
        'floor-concrete': '#8C8878',
        'floor-marking':  '#C8A820',
        'conveyor-dark':  '#3A3530',
        'car-blue':       '#2B6CB0',
        'machine-arm':    '#C87818',

        // Supervisor room
        'room-wall':      '#7090B0',
        'room-floor-a':   '#C8C8C8',
        'room-floor-b':   '#B0B0B0',
        'room-desk':      '#A0B8C8',
        'room-monitor':   '#1A2838',
        'room-worker':    '#3050A0',
        'room-hardhat':   '#F0C020',

        // HUD
        'hud-bg':     '#141008EE',
        'hud-border': '#3D3425',
        'hud-panel':  '#1C161299',

        // Money
        'money-positive': '#22C55E',
        'money-negative': '#EF4444',
        'money-neutral':  '#F59E0B',
      },
      fontFamily: {
        display: ['Orbitron', 'monospace'],
        mono:    ['JetBrains Mono', 'Consolas', 'monospace'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-ok':       '0 0 12px 2px rgba(34,197,94,0.4)',
        'glow-warning':  '0 0 12px 2px rgba(245,158,11,0.5)',
        'glow-critical': '0 0 16px 4px rgba(239,68,68,0.6)',
        'glow-repair':   '0 0 12px 2px rgba(59,130,246,0.5)',
        'glow-accent':   '0 0 20px 4px rgba(200,122,24,0.4)',
        'tile':          '0 4px 12px rgba(0,0,0,0.5)',
        'tile-hover':    '0 8px 24px rgba(0,0,0,0.6)',
        'panel':         '0 8px 32px rgba(0,0,0,0.7)',
        'hud':           '0 2px 16px rgba(0,0,0,0.8)',
      },
      backgroundImage: {
        'conveyor': 'repeating-linear-gradient(90deg, #2A2418 0px, #2A2418 18px, #1C1612 18px, #1C1612 36px)',
        'grid-dark': 'linear-gradient(rgba(61,52,37,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(61,52,37,0.15) 1px, transparent 1px)',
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
        'weld-spark':        'weldSpark 0.3s ease-out forwards',
        'paint-spray':       'paintSpray 2s ease-in-out infinite',
        'car-move':          'carMove 4s linear infinite',
        'arm-swing':         'armSwing 2s ease-in-out infinite',
        'worker-bob':        'workerBob 1.5s ease-in-out infinite',
        'gauge-fill':        'gaugeFill 3s ease-out forwards',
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
        weldSpark: {
          '0%':   { opacity: '1', transform: 'scale(1)' },
          '100%': { opacity: '0', transform: 'scale(2)' },
        },
        paintSpray: {
          '0%, 100%': { opacity: '0.4', transform: 'scaleX(1)' },
          '50%':       { opacity: '0.8', transform: 'scaleX(1.1)' },
        },
        carMove: {
          '0%':   { transform: 'translateX(-10%)' },
          '100%': { transform: 'translateX(110%)' },
        },
        armSwing: {
          '0%, 100%': { transform: 'rotate(-15deg)' },
          '50%':       { transform: 'rotate(15deg)' },
        },
        workerBob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':       { transform: 'translateY(-3px)' },
        },
        gaugeFill: {
          from: { strokeDashoffset: '100' },
          to:   { strokeDashoffset: '0' },
        },
      },
    },
  },
  plugins: [],
};
