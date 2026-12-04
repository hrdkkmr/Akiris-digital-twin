// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Supervisor Room Screen
// Flat isometric CSS art of physical control room
// ============================================================

import { motion } from 'framer-motion';
import { ChevronLeft, Building2 } from 'lucide-react';
import { useGameStore } from '../game/state/gameStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useEconomyStore } from '../game/state/economyStore';

export function SupervisorRoom() {
  const { navigateTo, setActiveView } = useGameStore((s) => ({
    navigateTo:    s.navigateTo,
    setActiveView: s.setActiveView,
  }));

  const { stations, incidents } = useFactoryStore((s) => ({
    stations:  s.stations,
    incidents: s.incidents,
  }));

  const { economy } = useEconomyStore();

  const activeIncidents = incidents.filter((i) => !i.resolved);
  const healthPct = stations.length > 0
    ? Math.round((stations.filter((s) => s.status === 'ok').length / stations.length) * 100)
    : 100;

  const criticalCount = activeIncidents.filter((i) => i.severity === 'critical').length;
  const warningCount  = activeIncidents.filter((i) => i.severity === 'major').length;

  function handleMonitorClick(view: 'factory' | 'cctv' | 'sensors') {
    setActiveView(view);
    navigateTo('game');
  }

  return (
    <div className="fixed inset-0 bg-game-bg flex flex-col overflow-hidden">
      {/* Scanline overlay */}
      <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none z-10" />

      {/* Top bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-20 flex items-center justify-between px-6 py-3 border-b border-game-border bg-game-panel/80 backdrop-blur-sm"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateTo('game')}
            className="flex items-center gap-2 px-3 py-1.5 rounded border border-game-border hover:border-accent/50 text-text-muted hover:text-text-primary transition-colors"
          >
            <ChevronLeft size={12} />
            <span className="font-mono text-[10px] tracking-[0.2em]">BACK TO CONTROL ROOM</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Building2 size={14} className="text-accent" />
          <span className="font-display text-xs tracking-[0.3em] text-text-primary">
            SUPERVISOR ROOM — LINE A
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-[10px] font-mono font-bold tracking-wider ${
            criticalCount > 0
              ? 'bg-status-critical/15 border-status-critical/40 text-status-critical'
              : activeIncidents.length > 0
              ? 'bg-status-warning/15 border-status-warning/40 text-status-warning'
              : 'bg-status-ok/10 border-status-ok/30 text-status-ok'
          }`}>
            <span className={`size-1.5 rounded-full ${criticalCount > 0 ? 'bg-status-critical animate-pulse' : activeIncidents.length > 0 ? 'bg-status-warning animate-pulse' : 'bg-status-ok'}`} />
            {criticalCount > 0 ? `${criticalCount} CRITICAL` : activeIncidents.length > 0 ? `${activeIncidents.length} ALERTS` : 'NOMINAL'}
          </div>
        </div>
      </motion.div>

      {/* Main content — SVG room */}
      <div className="relative z-20 flex-1 flex items-center justify-center overflow-hidden p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full h-full max-w-5xl"
        >
          <RoomSVG
            healthPct={healthPct}
            criticalCount={criticalCount}
            warningCount={warningCount}
            balance={economy.balance}
            onMonitorClick={handleMonitorClick}
          />
        </motion.div>
      </div>

      {/* Bottom control strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="relative z-20 flex items-center justify-between px-6 py-3 border-t border-game-border bg-game-panel/80 backdrop-blur-sm"
      >
        <span className="font-mono text-[9px] tracking-[0.2em] text-text-muted">
          AURORA MOTORS — SUPERVISOR CONTROL ROOM — LINE A OPERATIONS
        </span>
        <div className="flex items-center gap-6">
          <QuickAccessBtn label="FACTORY OVERVIEW" onClick={() => handleMonitorClick('factory')} />
          <QuickAccessBtn label="CCTV FEED" onClick={() => handleMonitorClick('cctv')} />
          <QuickAccessBtn label="SENSOR DATA" onClick={() => handleMonitorClick('sensors')} />
        </div>
      </motion.div>
    </div>
  );
}

// ── Quick access button ───────────────────────────────────────

function QuickAccessBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="font-mono text-[10px] tracking-[0.2em] text-text-muted hover:text-accent-bright border border-game-border hover:border-accent/50 px-3 py-1 rounded transition-all"
    >
      {label}
    </button>
  );
}

// ── Room SVG — flat isometric control room illustration ────────

interface RoomSVGProps {
  healthPct: number;
  criticalCount: number;
  warningCount: number;
  balance: number;
  onMonitorClick: (view: 'factory' | 'cctv' | 'sensors') => void;
}

function RoomSVG({ healthPct, criticalCount, warningCount, balance, onMonitorClick }: RoomSVGProps) {
  const alertColor = criticalCount > 0 ? '#EF4444' : warningCount > 0 ? '#F59E0B' : '#22C55E';

  return (
    <svg
      viewBox="0 0 800 500"
      className="w-full h-full"
      style={{ maxHeight: 'calc(100vh - 160px)' }}
    >
      <defs>
        {/* Checkerboard floor pattern */}
        <pattern id="floor-checker" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#C8C8C8" />
          <rect width="20" height="20" fill="#B0B0B0" />
          <rect x="20" y="20" width="20" height="20" fill="#B0B0B0" />
        </pattern>

        {/* Monitor screen glow gradient */}
        <radialGradient id="monitor-glow-green" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#22C55E" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="monitor-glow-amber" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="monitor-glow-red" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ── Background wall ───────────────────────── */}
      <rect x="0" y="0" width="800" height="500" fill="#2A3845" />

      {/* ── Floor — checkerboard ─────────────────── */}
      <rect x="0" y="300" width="800" height="200" fill="url(#floor-checker)" opacity="0.9" />

      {/* Floor → wall transition strip */}
      <rect x="0" y="296" width="800" height="8" fill="#1A2838" />

      {/* ── Back wall — lighter blue-grey ─────────── */}
      <rect x="0" y="0" width="800" height="300" fill="#3A4858" />

      {/* Wall panels / sections */}
      <rect x="20" y="20" width="760" height="260" rx="4" fill="none" stroke="#4A5868" strokeWidth="1" />

      {/* ── MAIN WALL MONITORS (5 screens) ────────── */}

      {/* Monitor 1 — FACTORY OVERVIEW */}
      <g onClick={() => onMonitorClick('factory')} style={{ cursor: 'pointer' }}>
        <rect x="50" y="40" width="130" height="90" rx="4" fill="#1A2838" stroke="#3A4858" strokeWidth="2" />
        {/* Screen content */}
        <rect x="55" y="45" width="120" height="80" rx="2" fill="#0A1420" />
        {/* Factory floor mini visualization */}
        {[0,1,2,3,4,5].map((i) => (
          <rect key={`f1a-${i}`} x={60 + i * 18} y={60} width={12} height={8} rx={1}
            fill={i === 2 ? '#EF4444' : '#22C55E'} opacity="0.7" />
        ))}
        {[0,1,2,3,4,5].map((i) => (
          <rect key={`f1b-${i}`} x={60 + i * 18} y={75} width={12} height={8} rx={1}
            fill={i === 4 ? '#F59E0B' : '#22C55E'} opacity="0.7" />
        ))}
        {[0,1,2,3,4,5,6,7].map((i) => (
          <rect key={`f1c-${i}`} x={60 + i * 13} y={90} width={9} height={6} rx={1}
            fill="#22C55E" opacity="0.6" />
        ))}
        {/* Health gauge */}
        <rect x={60} y={102} width={110} height={4} rx={2} fill="#0A0808" />
        <rect x={60} y={102} width={Math.max(4, (healthPct / 100) * 110)} height={4} rx={2}
          fill={healthPct > 70 ? '#22C55E' : healthPct > 40 ? '#F59E0B' : '#EF4444'}
        />
        {/* Label */}
        <rect x="50" y="134" width="130" height="18" rx="2" fill="#141008" stroke="#3A4858" strokeWidth="1" />
        <text x="115" y="146" fill="#B4A882" fontSize="8" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
          FACTORY OVERVIEW
        </text>
        {/* Hover indicator */}
        <rect x="50" y="40" width="130" height="112" rx="4" fill="#22C55E" opacity="0.04" />
      </g>

      {/* Monitor 2 — CCTV */}
      <g onClick={() => onMonitorClick('cctv')} style={{ cursor: 'pointer' }}>
        <rect x="210" y="40" width="130" height="90" rx="4" fill="#1A2838" stroke="#3A4858" strokeWidth="2" />
        <rect x="215" y="45" width="120" height="80" rx="2" fill="#0A1420" />
        {/* CCTV camera icon mockup */}
        <rect x="225" y="55" width="100" height="60" rx="2" fill="#080E18" />
        {/* Camera frame lines */}
        <rect x="230" y="60" width="88" height="4" rx="1" fill="#C87A18" opacity="0.5" />
        {/* Camera "scene" */}
        <ellipse cx="275" cy="90" rx="30" ry="18" fill="#0E1A28" stroke="#2B6CB0" strokeWidth="1" />
        <text x="275" y="93" fill="#2B6CB0" fontSize="7" fontFamily="monospace" textAnchor="middle">CAM</text>
        {/* REC indicator */}
        <circle cx="230" cy="58" r="3" fill="#EF4444">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.2s" repeatCount="indefinite" />
        </circle>
        <rect x="210" y="134" width="130" height="18" rx="2" fill="#141008" stroke="#3A4858" strokeWidth="1" />
        <text x="275" y="146" fill="#B4A882" fontSize="8" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
          CCTV FEED
        </text>
        <rect x="210" y="40" width="130" height="112" rx="4" fill="#C87A18" opacity="0.04" />
      </g>

      {/* Monitor 3 — SENSOR DATA */}
      <g onClick={() => onMonitorClick('sensors')} style={{ cursor: 'pointer' }}>
        <rect x="370" y="40" width="130" height="90" rx="4" fill="#1A2838" stroke="#3A4858" strokeWidth="2" />
        <rect x="375" y="45" width="120" height="80" rx="2" fill="#0A1420" />
        {/* Sensor waveform visualization */}
        <polyline
          points="380,100 393,75 406,88 419,65 432,80 445,70 458,85 471,72 484,90"
          fill="none" stroke="#C87A18" strokeWidth="1.5" strokeLinecap="round"
        />
        <polyline
          points="380,110 393,100 406,95 419,105 432,92 445,108 458,98 471,110 484,100"
          fill="none" stroke="#22C55E" strokeWidth="1" strokeLinecap="round" opacity="0.7"
        />
        {/* Axis lines */}
        <line x1="380" y1="115" x2="490" y2="115" stroke="#3A4858" strokeWidth="0.5" />
        <rect x="370" y="134" width="130" height="18" rx="2" fill="#141008" stroke="#3A4858" strokeWidth="1" />
        <text x="435" y="146" fill="#B4A882" fontSize="8" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
          SENSOR DATA
        </text>
        <rect x="370" y="40" width="130" height="112" rx="4" fill="#C87A18" opacity="0.04" />
      </g>

      {/* Monitor 4 — PRODUCTION */}
      <g>
        <rect x="530" y="40" width="130" height="90" rx="4" fill="#1A2838" stroke="#3A4858" strokeWidth="2" />
        <rect x="535" y="45" width="120" height="80" rx="2" fill="#0A1420" />
        {/* Production bar chart */}
        {[0.6, 0.8, 0.5, 0.9, 0.7].map((h, i) => (
          <rect key={i}
            x={545 + i * 20} y={45 + 70 * (1 - h)} width={14} height={70 * h} rx={1}
            fill={i === 3 ? '#22C55E' : '#C87A18'} opacity="0.7"
          />
        ))}
        {/* Target line */}
        <line x1="535" y1="80" x2="655" y2="80" stroke="#E6A020" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
        <rect x="530" y="134" width="130" height="18" rx="2" fill="#141008" stroke="#3A4858" strokeWidth="1" />
        <text x="595" y="146" fill="#B4A882" fontSize="8" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
          PRODUCTION
        </text>
      </g>

      {/* Monitor 5 — ALERTS */}
      <g>
        <rect x="630" y="40" width="130" height="90" rx="4" fill="#1A2838" stroke="#3A4858" strokeWidth="2" />
        <rect x="635" y="45" width="120" height="80" rx="2" fill="#0A1420" />
        {/* Alert count */}
        <text x="695" y="85" fill={alertColor} fontSize="28" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
          {criticalCount + warningCount}
        </text>
        <text x="695" y="102" fill="#6B5F42" fontSize="8" fontFamily="monospace" textAnchor="middle">
          ACTIVE ALERTS
        </text>
        {/* Blinking dot */}
        {(criticalCount + warningCount) > 0 && (
          <circle cx="695" cy="55" r="6" fill={alertColor}>
            <animate attributeName="opacity" values="1;0.2;1" dur="0.8s" repeatCount="indefinite" />
          </circle>
        )}
        <rect x="630" y="134" width="130" height="18" rx="2" fill="#141008" stroke="#3A4858" strokeWidth="1" />
        <text x="695" y="146" fill="#B4A882" fontSize="8" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
          ALERTS
        </text>
      </g>

      {/* ── Instrument gauges (right of monitors) ── */}

      {/* Factory Health Gauge */}
      <GaugeCircle cx={730} cy={95} r={30} value={healthPct} max={100}
        label="HEALTH" color={healthPct > 70 ? '#22C55E' : healthPct > 40 ? '#F59E0B' : '#EF4444'}
      />

      {/* ── Left wall — equipment racks ──────────── */}
      <rect x="0" y="20" width="40" height="260" fill="#2A3848" />
      {/* Rack slots */}
      {[30, 60, 90, 120, 150, 180, 210, 240].map((ry) => (
        <g key={ry}>
          <rect x="5" y={ry} width="30" height="22" rx="2" fill="#141008" stroke="#3A4858" strokeWidth="1" />
          <circle cx="10" cy={ry + 11} r="3"
            fill={ry === 90 ? '#EF4444' : ry === 150 ? '#F59E0B' : '#22C55E'}
            opacity="0.9">
            {ry === 90 && <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />}
          </circle>
          <rect x="16" y={ry + 7} width="16" height="8" rx="1" fill="#1C1612" />
        </g>
      ))}
      {/* Rack label */}
      <text x="20" y="270" fill="#3D3425" fontSize="6" fontFamily="monospace" textAnchor="middle"
        transform="rotate(-90, 20, 270)" letterSpacing="2">
        EQUIPMENT RACK A
      </text>

      {/* ── Floor furniture — central console ──────── */}

      {/* Console U-shape — dark warm */}
      {/* Left arm */}
      <rect x="180" y="320" width="120" height="60" rx="4" fill="#2A2418" stroke="#3D3425" strokeWidth="1.5" />
      {/* Right arm */}
      <rect x="500" y="320" width="120" height="60" rx="4" fill="#2A2418" stroke="#3D3425" strokeWidth="1.5" />
      {/* Top bar connecting */}
      <rect x="180" y="320" width="440" height="30" rx="4" fill="#2A2418" stroke="#3D3425" strokeWidth="1.5" />

      {/* Console monitor screens */}
      {[200, 265, 330, 395, 460, 525].map((mx, i) => (
        <g key={i}>
          <rect x={mx} y={298} width={55} height={35} rx="3" fill="#1A2838" stroke="#3D3425" strokeWidth="1" />
          <rect x={mx + 3} y={301} width={49} height={28} rx="2" fill="#0A1420" />
          {/* Mini screen content */}
          {i === 0 && <rect x={mx + 5} y={304} width={45} height={2} rx="1" fill="#22C55E" opacity="0.7" />}
          {i === 2 && <rect x={mx + 5} y={304} width={45} height={2} rx="1" fill={alertColor} opacity="0.7">
            <animate attributeName="opacity" values="0.7;0.2;0.7" dur="1.2s" repeatCount="indefinite" />
          </rect>}
          {i > 0 && i !== 2 && [0,1,2].map((j) => (
            <line key={j} x1={mx + 5} y1={304 + j * 7} x2={mx + 50} y2={304 + j * 7}
              stroke="#3D3425" strokeWidth="0.5" />
          ))}
          {/* Screen on/off indicator */}
          <circle cx={mx + 50} cy={300} r="2" fill={i === 1 ? '#EF4444' : '#22C55E'} opacity="0.8" />
        </g>
      ))}

      {/* Keyboard suggestion — small rectangles */}
      {[200, 260, 320, 380, 440, 500].map((kx, i) => (
        <rect key={i} x={kx} y={337} width={48} height={6} rx="1" fill="#1C1612" stroke="#3D3425" strokeWidth="0.5" />
      ))}

      {/* ── Worker figure 1 — main supervisor ─────── */}
      <WorkerFigure x={360} y={360} />

      {/* ── Operator stations (2 side desks) ────────── */}

      {/* Left operator station */}
      <rect x="80" y="360" width="90" height="50" rx="4" fill="#2A2418" stroke="#3D3425" strokeWidth="1.5" />
      <rect x="90" y="345" width="70" height="25" rx="3" fill="#1A2838" stroke="#3D3425" strokeWidth="1" />
      <rect x="93" y="348" width="64" height="18" rx="2" fill="#0A1420" />
      <WorkerFigure x={125} y={385} scale={0.75} />

      {/* Right operator station */}
      <rect x="630" y="360" width="90" height="50" rx="4" fill="#2A2418" stroke="#3D3425" strokeWidth="1.5" />
      <rect x="640" y="345" width="70" height="25" rx="3" fill="#1A2838" stroke="#3D3425" strokeWidth="1" />
      <rect x="643" y="348" width="64" height="18" rx="2" fill="#0A1420" />
      <WorkerFigure x={675} y={385} scale={0.75} />

      {/* ── Balance display ────────────────────────── */}
      <rect x="310" y="460" width="180" height="30" rx="4" fill="#141008" stroke="#3D3425" strokeWidth="1" />
      <text x="400" y="472" fill="#6B5F42" fontSize="7" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
        OPERATING BALANCE
      </text>
      <text x="400" y="484" fill={balance > 0 ? '#E6A020' : '#EF4444'} fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
        ${(Math.abs(balance) / 1000).toFixed(0)}K
      </text>

      {/* ── Room label ──────────────────────────────── */}
      <text x="400" y="494" fill="#3D3425" fontSize="7" fontFamily="monospace" textAnchor="middle" letterSpacing="2">
        AURORA MOTORS — SUPERVISOR CONTROL ROOM
      </text>
    </svg>
  );
}

// ── Gauge circle ──────────────────────────────────────────────

function GaugeCircle({ cx, cy, r, value, max, label, color }: {
  cx: number; cy: number; r: number; value: number; max: number; label: string; color: string;
}) {
  const pct = Math.min(1, value / max);
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - pct);

  return (
    <g>
      {/* Gauge background */}
      <circle cx={cx} cy={cy} r={r} fill="#141008" stroke="#3D3425" strokeWidth="2" />
      {/* Gauge fill */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={`${circumference}`}
        strokeDashoffset={`${dashOffset}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        opacity="0.9"
      />
      {/* Value */}
      <text x={cx} y={cy - 2} fill={color} fontSize="12" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
        {value}%
      </text>
      <text x={cx} y={cy + 10} fill="#6B5F42" fontSize="6" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
        {label}
      </text>
    </g>
  );
}

// ── Worker figure SVG ─────────────────────────────────────────

function WorkerFigure({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Hard hat — amber/gold */}
      <ellipse cx="0" cy="-28" rx="9" ry="5" fill="#F0C020" />
      <rect x="-7" y="-25" width="14" height="4" rx="1" fill="#D97706" />
      {/* Head */}
      <circle cx="0" cy="-18" r="7" fill="#C4976A" />
      {/* Body — blue uniform */}
      <rect x="-9" y="-10" width="18" height="18" rx="3" fill="#3050A0" />
      {/* Legs */}
      <rect x="-7" y="8" width="6" height="12" rx="2" fill="#243880" />
      <rect x="1" y="8" width="6" height="12" rx="2" fill="#243880" />
      {/* Arms */}
      <rect x="-15" y="-8" width="6" height="12" rx="2" fill="#3050A0" transform="rotate(15, -12, -2)" />
      <rect x="9" y="-8" width="6" height="12" rx="2" fill="#3050A0" transform="rotate(-15, 12, -2)" />
    </g>
  );
}
