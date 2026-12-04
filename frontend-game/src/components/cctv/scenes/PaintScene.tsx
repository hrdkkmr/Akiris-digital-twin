// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Paint Scene (CCTV)
// Warm industrial dark theme — amber/gold accents
// ============================================================

import React from 'react';
import type { StationState, StationArchetype } from '../../../game/types';

interface PaintSceneProps {
  station: StationState;
  archetype: StationArchetype;
}

// ── Car side profile — warm dark tones ───────────────────────

function CarSideProfile({ status }: { status: StationState['status'] }) {
  const bodyFill =
    status === 'offline'  ? '#0D0A08' :
    status === 'critical' ? '#120808' : '#0E1A28';
  const bodyStroke =
    status === 'ok'       ? '#2B6CB0' :
    status === 'warning'  ? '#7A5A00' :
    status === 'critical' ? '#7A1A1A' :
    status === 'repairing'? '#1E3A6E' :
                            '#2A2010';

  return (
    <g>
      {/* Car shadow */}
      <ellipse cx={200} cy={192} rx={130} ry={6} fill="#000000" opacity="0.4" />

      {/* Main car body */}
      <path
        d={`M 80,185 L 80,155 Q 80,145 90,142 L 130,135
            Q 148,120 165,118 L 240,118
            Q 258,118 275,135 L 300,145
            Q 310,148 315,155 L 315,185 Z`}
        fill={bodyFill} stroke={bodyStroke} strokeWidth="2"
      />

      {/* Cabin / windows */}
      <path
        d={`M 150,138 Q 155,122 170,120 L 230,120
            Q 245,120 258,135 L 258,152 L 150,152 Z`}
        fill={status === 'offline' ? '#080608' : '#0A1830'}
        stroke={bodyStroke} strokeWidth="1.5" opacity="0.9"
      />
      <line x1={204} y1={120} x2={204} y2={152} stroke={bodyStroke} strokeWidth="1" opacity="0.5" />

      {/* Windshield glare */}
      <line x1={170} y1={124} x2={200} y2={121} stroke="#1E3A5A" strokeWidth="1" opacity="0.4" />

      {/* Wheel arches */}
      <ellipse cx={120} cy={183} rx={30} ry={16} fill={bodyFill} stroke={bodyStroke} strokeWidth="1.5" />
      <ellipse cx={278} cy={183} rx={30} ry={16} fill={bodyFill} stroke={bodyStroke} strokeWidth="1.5" />

      {/* Wheels */}
      <circle cx={120} cy={183} r={22} fill="#060A10" stroke="#2A2010" strokeWidth="2" />
      <circle cx={120} cy={183} r={12} fill="#0A0F18" stroke="#3D3425" strokeWidth="1" />
      <circle cx={120} cy={183} r={4}  fill="#2A2010" />
      <circle cx={278} cy={183} r={22} fill="#060A10" stroke="#2A2010" strokeWidth="2" />
      <circle cx={278} cy={183} r={12} fill="#0A0F18" stroke="#3D3425" strokeWidth="1" />
      <circle cx={278} cy={183} r={4}  fill="#2A2010" />

      {/* Bumpers */}
      <path d="M 80,160 Q 70,165 72,175 L 80,175" fill="none" stroke={bodyStroke} strokeWidth="2" />
      <path d="M 315,160 Q 326,165 324,175 L 315,175" fill="none" stroke={bodyStroke} strokeWidth="2" />

      {/* Door line */}
      <line x1={148} y1={152} x2={148} y2={180} stroke={bodyStroke} strokeWidth="1" opacity="0.4" />
    </g>
  );
}

// ── Paint booth structure ─────────────────────────────────────

function PaintBooth({ archetype }: { archetype: StationArchetype }) {
  const wallColor =
    archetype === 'painting'    ? '#12100A' :
    archetype === 'curing'      ? '#1A0E08' :
                                  '#12100E';
  const wallStroke =
    archetype === 'painting'    ? '#3D3425' :
    archetype === 'curing'      ? '#5A2A10' :
                                  '#3A2A18';

  const isCuring = archetype === 'curing';

  return (
    <g>
      {/* Booth floor */}
      <rect x={40} y={188} width={320} height={12} rx={2} fill="#0A0808" stroke="#3D3425" strokeWidth="1" />

      {/* Drain grates */}
      {[80, 160, 240, 320].map((gx) => (
        <rect key={gx} x={gx - 10} y={190} width={20} height={6} rx={1}
          fill="#060808" stroke="#3D3425" strokeWidth="0.5" />
      ))}

      {/* Booth walls */}
      <rect x={30} y={30} width={16} height={165} rx={2}
        fill={wallColor} stroke={wallStroke} strokeWidth="1" />
      <rect x={354} y={30} width={16} height={165} rx={2}
        fill={wallColor} stroke={wallStroke} strokeWidth="1" />
      <rect x={30} y={22} width={340} height={14} rx={2}
        fill={wallColor} stroke={wallStroke} strokeWidth="1" />

      {/* Ceiling exhaust vents */}
      {[80, 140, 200, 260, 320].map((vx) => (
        <rect key={vx} x={vx - 8} y={24} width={16} height={8} rx={1}
          fill="#040608" stroke={wallStroke} strokeWidth="0.5" />
      ))}

      {/* Curing oven heating coils */}
      {isCuring && (
        <g>
          {[60, 100, 140, 180, 220, 260, 300, 340].map((hx) => (
            <line key={hx} x1={hx} y1={36} x2={hx} y2={80}
              stroke="#FF4400" strokeWidth="1.5" opacity="0.4"
              style={{ animation: `heat-glow 1.5s ease-in-out ${hx * 0.005}s infinite` }}
            />
          ))}
          <rect x={46} y={36} width={308} height={148}
            fill="url(#heat-gradient-w)"
            opacity="0.1"
            style={{ animation: 'heat-glow 2s ease-in-out infinite' }}
          />
        </g>
      )}
    </g>
  );
}

// ── Spray nozzle ──────────────────────────────────────────────

function SprayNozzle({ x, y, angle, targetX, targetY, active, reduced = false, color, delay }: {
  x: number; y: number; angle: number; targetX: number; targetY: number;
  active: boolean; reduced?: boolean; color: string; delay: number;
}) {
  const rad = (angle * Math.PI) / 180;
  const sprayLen = reduced ? 40 : 65;
  const spread = reduced ? 8 : 18;
  const nozzleRad = rad + Math.PI;
  const nx = Math.cos(nozzleRad) * 14;
  const ny = Math.sin(nozzleRad) * 14;

  if (!active) {
    return (
      <g>
        <rect x={x - 5} y={y - 5} width={10} height={10} rx={2}
          fill="#1C1612" stroke="#3D3425" strokeWidth="1" />
      </g>
    );
  }

  return (
    <g>
      <line x1={x} y1={y} x2={x + nx} y2={y + ny}
        stroke="#3A3020" strokeWidth="4" strokeLinecap="round" />
      <rect x={x - 5} y={y - 5} width={10} height={10} rx={2}
        fill="#221E14" stroke="#C87A18" strokeWidth="1.5" />
      <line x1={x} y1={y}
        x2={x + Math.cos(rad) * sprayLen}
        y2={y + Math.sin(rad) * sprayLen}
        stroke={color} strokeWidth="2.5" strokeDasharray="6 4" opacity="0.75"
        style={{ animation: `spray-flow 0.8s linear ${delay}s infinite` }}
      />
      <line x1={x} y1={y}
        x2={x + Math.cos(rad - 0.25) * (sprayLen * 0.7)}
        y2={y + Math.sin(rad - 0.25) * (sprayLen * 0.7)}
        stroke={color} strokeWidth="1.5" strokeDasharray="4 5" opacity="0.5"
        style={{ animation: `spray-flow 0.8s linear ${delay + 0.15}s infinite` }}
      />
      <line x1={x} y1={y}
        x2={x + Math.cos(rad + 0.25) * (sprayLen * 0.7)}
        y2={y + Math.sin(rad + 0.25) * (sprayLen * 0.7)}
        stroke={color} strokeWidth="1.5" strokeDasharray="4 5" opacity="0.5"
        style={{ animation: `spray-flow 0.8s linear ${delay + 0.3}s infinite` }}
      />
      {[0, 1, 2, 3].map((i) => {
        const pRad = rad + (i - 1.5) * 0.15;
        const pLen = sprayLen * (0.5 + i * 0.1);
        return (
          <circle key={i}
            cx={x + Math.cos(pRad) * pLen}
            cy={y + Math.sin(pRad) * pLen}
            r={reduced ? 2 : 3} fill={color} opacity="0.2"
            style={{ animation: `mist-pulse 1.2s ease-in-out ${delay + i * 0.1}s infinite` }}
          />
        );
      })}
      <circle cx={targetX} cy={targetY} r={spread / 2}
        fill={color} opacity="0.08"
        style={{ animation: `mist-pulse 1s ease-in-out ${delay}s infinite` }}
      />
    </g>
  );
}

// ── Pretreatment wash heads ───────────────────────────────────

function WashHeads({ active }: { active: boolean }) {
  const positions = [
    { x: 46,  y: 80,  dir: 1  },
    { x: 46,  y: 120, dir: 1  },
    { x: 46,  y: 160, dir: 1  },
    { x: 354, y: 80,  dir: -1 },
    { x: 354, y: 120, dir: -1 },
    { x: 354, y: 160, dir: -1 },
  ];

  return (
    <g>
      {positions.map((pos, i) => (
        <g key={i}>
          <circle cx={pos.x} cy={pos.y} r={5} fill="#221E14" stroke="#C87A18" strokeWidth="1" />
          {active && Array.from({ length: 4 }).map((_, j) => (
            <line key={j}
              x1={pos.x} y1={pos.y}
              x2={pos.x + pos.dir * (20 + j * 5)}
              y2={pos.y + (j - 1.5) * 6}
              stroke="#38BDF8" strokeWidth="1" opacity="0.5" strokeDasharray="3 3"
              style={{ animation: `spray-flow 0.6s linear ${i * 0.1 + j * 0.05}s infinite` }}
            />
          ))}
        </g>
      ))}
    </g>
  );
}

// ── Maintenance access ────────────────────────────────────────

function MaintenanceAccess() {
  return (
    <g>
      <rect x={30} y={80} width={30} height={100} rx={2}
        fill="#0A1428" stroke="#3B82F6" strokeWidth="1.5"
        transform="rotate(-40, 30, 80)"
      />
      <line x1={48} y1={36} x2={48} y2={188} stroke="#2A3A50" strokeWidth="2" />
      <line x1={56} y1={36} x2={56} y2={188} stroke="#2A3A50" strokeWidth="2" />
      {[60, 90, 120, 150, 170].map((ry) => (
        <line key={ry} x1={48} y1={ry} x2={56} y2={ry} stroke="#2A3A50" strokeWidth="1.5" />
      ))}
      <circle cx={52} cy={130} r={5} fill="#C4976A" />
      <rect x={48} y={135} width={8} height={12} rx={1} fill="#3050A0" />
      <text x={70} y={200} fill="#3B82F6" fontSize="8" fontFamily="monospace" letterSpacing="1">
        BOOTH ACCESS OPEN
      </text>
    </g>
  );
}

// ── Main scene ────────────────────────────────────────────────

export function PaintScene({ station, archetype }: PaintSceneProps): React.ReactElement {
  const isOk       = station.status === 'ok';
  const isWarning  = station.status === 'warning';
  const isCritical = station.status === 'critical';
  const isOffline  = station.status === 'offline';
  const isRepair   = station.status === 'repairing';

  const isPainting = archetype === 'painting';
  const isCuring   = archetype === 'curing';
  const isPretreat = archetype === 'pretreatment';

  const sprayColor = isPainting ? '#6366F1' : isPretreat ? '#38BDF8' : '#FF6B2B';
  const sprayActive = isOk || isWarning;

  const topNozzles = [
    { x: 130, y: 36, angle: 95,  targetX: 120, targetY: 155, delay: 0.0 },
    { x: 200, y: 36, angle: 90,  targetX: 200, targetY: 145, delay: 0.4 },
    { x: 270, y: 36, angle: 85,  targetX: 278, targetY: 155, delay: 0.8 },
  ];

  const sideNozzles = [
    { x: 46,  y: 150, angle: 0,   targetX: 100, targetY: 160, delay: 0.2 },
    { x: 354, y: 150, angle: 180, targetX: 300, targetY: 160, delay: 0.6 },
  ];

  return (
    <svg viewBox="0 0 400 260" className="w-full h-full" style={{ background: 'transparent' }}>
      <style>{`
        @keyframes spray-flow {
          from { stroke-dashoffset: 0; }
          to   { stroke-dashoffset: -20; }
        }
        @keyframes mist-pulse {
          0%, 100% { opacity: 0.2; }
          50%       { opacity: 0.5; }
        }
        @keyframes heat-glow {
          0%, 100% { opacity: 0.1; }
          50%       { opacity: 0.3; }
        }
        @keyframes curing-pulse {
          0%, 100% { stroke-opacity: 0.3; }
          50%       { stroke-opacity: 0.8; }
        }
        @keyframes critical-flash {
          0%, 100% { opacity: 0.1; }
          50%       { opacity: 0.35; }
        }
      `}</style>

      <defs>
        <pattern id="floor-grid-p" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1C1612" strokeWidth="0.5" />
        </pattern>
        <radialGradient id="heat-gradient-w" cx="50%" cy="50%">
          <stop offset="0%"   stopColor="#FF4400" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FF4400" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="paint-mist-w" cx="50%" cy="80%">
          <stop offset="0%"   stopColor={sprayColor} stopOpacity="0.08" />
          <stop offset="100%" stopColor={sprayColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Warm dark floor */}
      <rect width="400" height="260" fill="#100E08" />
      <rect width="400" height="260" fill="url(#floor-grid-p)" opacity="0.6" />

      {/* Zone label */}
      <text x="8" y="16" fill="#3D3425" fontSize="8" fontFamily="monospace" fontWeight="bold" letterSpacing="2">
        PAINT ZONE / {archetype.toUpperCase().replace('_', ' ')}
      </text>

      {/* Critical overlay */}
      {isCritical && (
        <rect width="400" height="260" fill="#EF4444"
          style={{ animation: 'critical-flash 1s ease-in-out infinite' }}
        />
      )}

      {/* Paint booth structure */}
      <PaintBooth archetype={archetype} />

      {/* Paint mist ambient */}
      {isPainting && sprayActive && (
        <rect x={46} y={36} width={308} height={148} fill="url(#paint-mist-w)"
          style={{ animation: 'mist-pulse 2s ease-in-out infinite' }}
        />
      )}

      {/* Car inside booth */}
      <CarSideProfile status={station.status} />

      {/* Pretreatment wash heads */}
      {isPretreat && <WashHeads active={sprayActive} />}

      {/* Spray guns for painting */}
      {isPainting && !isOffline && !isRepair && (
        <g>
          {topNozzles.map((n, i) => (
            <SprayNozzle key={`top-${i}`}
              x={n.x} y={n.y} angle={n.angle}
              targetX={n.targetX} targetY={n.targetY}
              active={sprayActive}
              reduced={isWarning && i === 1}
              color={sprayColor} delay={n.delay}
            />
          ))}
          {sideNozzles.map((n, i) => (
            <SprayNozzle key={`side-${i}`}
              x={n.x} y={n.y} angle={n.angle}
              targetX={n.targetX} targetY={n.targetY}
              active={sprayActive && !(isWarning && i === 0)}
              reduced={false}
              color={sprayColor} delay={n.delay}
            />
          ))}
        </g>
      )}

      {/* Curing: infrared heating elements */}
      {isCuring && !isOffline && (
        <g>
          {[70, 110, 150, 190, 230, 270, 310, 350].map((hx, i) => (
            <line key={hx} x1={hx} y1={36} x2={hx} y2={188}
              stroke="#FF4400"
              strokeWidth={isOk ? 1.5 : isWarning ? 1 : 0.5}
              opacity={isOk ? 0.4 : isWarning ? 0.2 : 0.1}
              style={isOk ? { animation: `curing-pulse 1.5s ease-in-out ${i * 0.15}s infinite` } : undefined}
            />
          ))}
          <rect x={160} y={40} width={80} height={22} rx={3}
            fill="#100A08" stroke={isOk ? '#FF4400' : '#3A1A10'} strokeWidth="1"
          />
          <text x={200} y={48} fill={isOk ? '#FF6630' : '#5A2510'} fontSize="7" fontFamily="monospace" textAnchor="middle">
            TEMP
          </text>
          <text x={200} y={58} fill={isOk ? '#FF8844' : '#5A2510'} fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
            {isOk ? '185°C' : isWarning ? '163°C' : '—'}
          </text>
        </g>
      )}

      {/* Repairing: maintenance access */}
      {isRepair && <MaintenanceAccess />}

      {/* Offline overlay */}
      {isOffline && (
        <rect width="400" height="260" fill="#000000" opacity="0.65" />
      )}

      {/* Critical halt indicator */}
      {isCritical && (
        <g transform="translate(200,110)">
          <polygon points="0,-24 20,10 -20,10" fill="none" stroke="#EF4444" strokeWidth="3" />
          <line x1={0} y1={-14} x2={0} y2={-2} stroke="#EF4444" strokeWidth="2.5" />
          <circle cx={0} cy={5} r={2} fill="#EF4444" />
          <text x={0} y={34} fill="#EF4444" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle" letterSpacing="2">
            SPRAY SYSTEM FAULT
          </text>
        </g>
      )}

      {/* Health bar */}
      <rect x={40} y={240} width={320} height={4} rx={2} fill="#100E08" stroke="#3D3425" strokeWidth="0.5" />
      <rect x={40} y={240}
        width={Math.max(0, (station.health / 100) * 320)}
        height={4} rx={2}
        fill={station.health > 65 ? '#22C55E' : station.health > 35 ? '#F59E0B' : '#EF4444'}
        opacity="0.85"
      />
      <text x={40} y={255} fill="#3D3425" fontSize="7" fontFamily="monospace">
        HEALTH {Math.round(station.health)}%
      </text>
      <text x={360} y={255} fill="#3D3425" fontSize="7" fontFamily="monospace" textAnchor="end">
        ANOMALY {Math.round(station.anomalyScore * 100)}%
      </text>
    </svg>
  );
}
