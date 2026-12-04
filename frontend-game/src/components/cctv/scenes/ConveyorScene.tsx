// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Conveyor Scene (CCTV)
// Used for alignment archetype and as fallback
// Side view of conveyor belt with vehicles moving along it
// ============================================================

import React, { useEffect, useRef, useState } from 'react';
import type { StationState } from '../../../game/types';

interface ConveyorSceneProps {
  station: StationState;
}

interface VehicleDot {
  id: number;
  x: number;
  speed: number;
}

// ── Conveyor belt structure ───────────────────────────────────

function ConveyorBelt({ active }: { active: boolean }) {
  return (
    <g>
      {/* Upper rail */}
      <rect x={30} y={134} width={340} height={8} rx={2}
        fill="#0A1018" stroke="#1A2535" strokeWidth="1.5"
      />
      {/* Lower rail */}
      <rect x={30} y={160} width={340} height={8} rx={2}
        fill="#0A1018" stroke="#1A2535" strokeWidth="1.5"
      />
      {/* Belt surface */}
      <rect x={30} y={142} width={340} height={18}
        fill="#080C14"
        stroke="none"
      />
      {/* Belt segments / links */}
      {active ? (
        <rect x={30} y={142} width={340} height={18}
          fill="none"
          stroke="#1A2535"
          strokeWidth="0"
          style={{
            backgroundImage: 'repeating-linear-gradient(90deg, #1A2535 0px, #1A2535 1px, transparent 1px, transparent 20px)',
            animation: 'conveyor-move 1s linear infinite',
          }}
        />
      ) : null}
      {/* Animated belt tread marks */}
      {active && (
        <g style={{
          animation: 'belt-scroll 1s linear infinite',
        }}>
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={i}
              x1={30 + i * 20} y1={142}
              x2={30 + i * 20} y2={160}
              stroke="#1A2535" strokeWidth="1" opacity="0.6"
            />
          ))}
        </g>
      )}

      {/* Drive wheel left */}
      <ellipse cx={36} cy={151} rx={10} ry={16}
        fill="#0A1018" stroke="#2A3A50" strokeWidth="2"
      />
      {active && (
        <ellipse cx={36} cy={151} rx={5} ry={8}
          fill="none" stroke="#C87A18" strokeWidth="1.5"
          style={{ animation: 'wheel-spin 0.6s linear infinite', transformOrigin: '36px 151px' }}
        />
      )}

      {/* Drive wheel right */}
      <ellipse cx={364} cy={151} rx={10} ry={16}
        fill="#0A1018" stroke="#2A3A50" strokeWidth="2"
      />
      {active && (
        <ellipse cx={364} cy={151} rx={5} ry={8}
          fill="none" stroke="#C87A18" strokeWidth="1.5"
          style={{ animation: 'wheel-spin 0.6s linear infinite', transformOrigin: '364px 151px' }}
        />
      )}

      {/* Support legs */}
      {[80, 160, 240, 320].map((lx) => (
        <g key={lx}>
          <rect x={lx - 3} y={168} width={6} height={30} rx={1}
            fill="#0A1018" stroke="#1A2535" strokeWidth="1" />
          <rect x={lx - 10} y={196} width={20} height={4} rx={1}
            fill="#0A1018" stroke="#1A2535" strokeWidth="1" />
        </g>
      ))}
    </g>
  );
}

// ── Vehicle body on conveyor ──────────────────────────────────

function ConveyorVehicle({ x, opacity = 1 }: { x: number; opacity?: number }) {
  return (
    <g transform={`translate(${x}, 115)`} opacity={opacity}>
      {/* Car body */}
      <path
        d={`M 0,20 L 0,8 Q 0,2 5,0 L 18,0 Q 24,-4 30,-4
            L 50,-4 Q 56,-4 62,0 L 72,4 Q 76,6 76,10 L 76,20 Z`}
        fill="#0D1520" stroke="#1E3A5A" strokeWidth="1.5"
      />
      {/* Cabin */}
      <path
        d={`M 20,0 Q 24,-8 30,-9 L 50,-9 Q 56,-9 60,0 L 60,6 L 20,6 Z`}
        fill="#080F20" stroke="#1A2D40" strokeWidth="1"
      />
      {/* Wheels */}
      <circle cx={16} cy={20} r={7} fill="#060A10" stroke="#1A2535" strokeWidth="1.5" />
      <circle cx={16} cy={20} r={3} fill="#0A0F18" />
      <circle cx={60} cy={20} r={7} fill="#060A10" stroke="#1A2535" strokeWidth="1.5" />
      <circle cx={60} cy={20} r={3} fill="#0A0F18" />
    </g>
  );
}

// ── Alignment laser crosshair system ─────────────────────────

function AlignmentSystem({ active, warning }: { active: boolean; warning: boolean }) {
  const color = warning ? '#F59E0B' : '#00FF88';
  const opacity = active ? 1 : 0.1;

  return (
    <g opacity={opacity}>
      {/* Horizontal laser rail */}
      <line x1={30} y1={120} x2={370} y2={120}
        stroke={color} strokeWidth="1"
        strokeDasharray="8 4"
        style={active ? { animation: `laser-pulse 2s ease-in-out infinite` } : undefined}
      />
      {/* Vertical reference lines */}
      {[120, 200, 280].map((lx) => (
        <line key={lx} x1={lx} y1={80} x2={lx} y2={134}
          stroke={color} strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.6"
          style={active ? { animation: `laser-pulse 2s ease-in-out ${lx * 0.002}s infinite` } : undefined}
        />
      ))}
      {/* Crosshair at center */}
      <g transform="translate(200, 120)">
        <circle r={12} fill="none" stroke={color} strokeWidth="1.5"
          style={active ? { animation: 'laser-pulse 1.5s ease-in-out 0.5s infinite' } : undefined}
        />
        <line x1={-18} y1={0} x2={-14} y2={0} stroke={color} strokeWidth="2" />
        <line x1={14} y1={0} x2={18} y2={0} stroke={color} strokeWidth="2" />
        <line x1={0} y1={-18} x2={0} y2={-14} stroke={color} strokeWidth="2" />
        <line x1={0} y1={14} x2={0} y2={18} stroke={color} strokeWidth="2" />
      </g>
      {/* Sensor readout */}
      <rect x={148} y={58} width={104} height={28} rx={3}
        fill="#040810" stroke={active ? color : '#1A2535'} strokeWidth="1"
      />
      <text x={200} y={70} fill={active ? color : '#1A2535'}
        fontSize="6" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
        LASER ALIGN
      </text>
      <text x={200} y={80} fill={active ? (warning ? '#FCD34D' : '#6BFFBB') : '#1A2535'}
        fontSize="8" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
        {active ? (warning ? 'ADJ REQ' : 'NOMINAL') : '——'}
      </text>
    </g>
  );
}

// ── Main scene ────────────────────────────────────────────────

export function ConveyorScene({ station }: ConveyorSceneProps): React.ReactElement {
  const isOk       = station.status === 'ok';
  const isWarning  = station.status === 'warning';
  const isCritical = station.status === 'critical';
  const isOffline  = station.status === 'offline';
  const isRepair   = station.status === 'repairing';

  const active = isOk || isWarning;

  // Vehicle animation state
  const [vehicles, setVehicles] = useState<VehicleDot[]>([
    { id: 0, x: -80,  speed: 0.8 },
    { id: 1, x: 50,   speed: 0.8 },
    { id: 2, x: 180,  speed: 0.8 },
  ]);
  const nextId = useRef(3);
  const rafRef = useRef<number>(0);
  const lastTime = useRef<number>(0);

  useEffect(() => {
    if (!active) return;

    const tick = (timestamp: number) => {
      if (!lastTime.current) lastTime.current = timestamp;
      const delta = (timestamp - lastTime.current) / 1000;
      lastTime.current = timestamp;

      setVehicles((prev) => {
        const updated = prev
          .map((v) => ({ ...v, x: v.x + v.speed * delta * 60 }))
          .filter((v) => v.x < 460);

        // Spawn new vehicle when first one is past x=120
        if (updated.length === 0 || (updated.length > 0 && updated[updated.length - 1].x > 160)) {
          const shouldSpawn = updated.length < 3 && (updated.length === 0 || updated[updated.length - 1].x > 160);
          if (shouldSpawn) {
            updated.push({ id: nextId.current++, x: -80, speed: isWarning ? 0.4 : 0.8 });
          }
        }

        return updated;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, isWarning]);

  return (
    <svg viewBox="0 0 400 260" className="w-full h-full" style={{ background: 'transparent' }}>
      <style>{`
        @keyframes belt-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-20px); }
        }
        @keyframes wheel-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes laser-pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
        @keyframes critical-flash {
          0%, 100% { opacity: 0.1; }
          50%       { opacity: 0.35; }
        }
      `}</style>

      <defs>
        <pattern id="floor-grid-c" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1C1612" strokeWidth="0.5" />
        </pattern>
        <clipPath id="conveyor-clip">
          <rect x={30} y={80} width={340} height={120} />
        </clipPath>
      </defs>

      {/* Warm dark floor */}
      <rect width="400" height="260" fill="#100E08" />
      <rect width="400" height="260" fill="url(#floor-grid-c)" opacity="0.6" />

      {/* Zone label */}
      <text x="8" y="16" fill="#3D3425" fontSize="8" fontFamily="monospace" fontWeight="bold" letterSpacing="2">
        BODY SHOP / ALIGNMENT
      </text>

      {/* Critical overlay */}
      {isCritical && (
        <rect width="400" height="260" fill="#EF4444"
          style={{ animation: 'critical-flash 1s ease-in-out infinite' }} />
      )}

      {/* Direction arrows */}
      {active && [100, 180, 260, 340].map((ax) => (
        <path key={ax}
          d={`M ${ax},148 L ${ax + 8},151 L ${ax},154 Z`}
          fill="#C87A18" opacity="0.4"
        />
      ))}

      {/* Alignment sensor arms */}
      <AlignmentSystem active={active} warning={isWarning} />

      {/* Conveyor structure (behind vehicles) */}
      <ConveyorBelt active={active} />

      {/* Vehicles on belt */}
      <g clipPath="url(#conveyor-clip)">
        {active && vehicles.map((v) => (
          <ConveyorVehicle
            key={v.id}
            x={v.x}
            opacity={v.x < 0 ? Math.max(0, 1 + v.x / 80) : v.x > 380 ? Math.max(0, 1 - (v.x - 380) / 80) : 1}
          />
        ))}
        {/* Stopped / critical: one halted vehicle */}
        {(isCritical || isOffline) && (
          <ConveyorVehicle x={160} opacity={isCritical ? 0.6 : 0.2} />
        )}
        {/* Repairing: vehicle partially on belt */}
        {isRepair && (
          <ConveyorVehicle x={160} opacity={0.7} />
        )}
      </g>

      {/* Warning indicator for jammed belt */}
      {isCritical && (
        <g transform="translate(200,100)">
          <polygon points="0,-22 18,10 -18,10" fill="none" stroke="#EF4444" strokeWidth="3" />
          <line x1={0} y1={-13} x2={0} y2={-2} stroke="#EF4444" strokeWidth="2.5" />
          <circle cx={0} cy={5} r={2} fill="#EF4444" />
          <text x={0} y={34} fill="#EF4444" fontSize="9" fontFamily="monospace"
            fontWeight="bold" textAnchor="middle" letterSpacing="2">
            CONVEYOR HALTED
          </text>
        </g>
      )}

      {/* Repair state */}
      {isRepair && (
        <text x={200} y={215} fill="#3B82F6" fontSize="8" fontFamily="monospace"
          textAnchor="middle" letterSpacing="1">
          MAINTENANCE IN PROGRESS
        </text>
      )}

      {/* Offline overlay */}
      {isOffline && (
        <rect width="400" height="260" fill="#000000" opacity="0.65" />
      )}

      {/* Speed indicator */}
      {active && (
        <g>
          <rect x={320} y={56} width={60} height={22} rx={3}
            fill="#100E08" stroke={isWarning ? '#F59E0B' : '#3D3425'} strokeWidth="1"
          />
          <text x={350} y={65} fill={isWarning ? '#F59E0B' : '#6B5F42'}
            fontSize="6" fontFamily="monospace" textAnchor="middle">
            BELT SPD
          </text>
          <text x={350} y={74} fill={isWarning ? '#FCD34D' : '#C87A18'}
            fontSize="8" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
            {isWarning ? '0.4 m/s' : '0.8 m/s'}
          </text>
        </g>
      )}

      {/* Health bar — warm */}
      <rect x={40} y={240} width={320} height={4} rx={2} fill="#100E08" stroke="#3D3425" strokeWidth="0.5" />
      <rect x={40} y={240}
        width={Math.max(0, (station.health / 100) * 320)}
        height={4} rx={2}
        fill={station.health > 65 ? '#22C55E' : station.health > 35 ? '#F59E0B' : '#EF4444'}
        opacity="0.85"
      />
      <text x={40}  y={255} fill="#3D3425" fontSize="7" fontFamily="monospace">
        HEALTH {Math.round(station.health)}%
      </text>
      <text x={360} y={255} fill="#3D3425" fontSize="7" fontFamily="monospace" textAnchor="end">
        WEAR {Math.round(station.wear * 100)}%
      </text>
    </svg>
  );
}
