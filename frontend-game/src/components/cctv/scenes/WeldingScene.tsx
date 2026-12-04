// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Welding Scene (CCTV)
// Warm industrial dark theme — amber/gold accents
// ============================================================

import React, { useRef } from 'react';
import type { StationState, StationArchetype } from '../../../game/types';

interface WeldingSceneProps {
  station: StationState;
  archetype: StationArchetype;
}

// ── Weld spark cluster ────────────────────────────────────────

function SparkCluster({ cx, cy, delay, active, erratic = false }: {
  cx: number; cy: number; delay: number; active: boolean; erratic?: boolean;
}) {
  if (!active) return null;

  const sparkCount = erratic ? 3 : 5;
  const baseRadius = erratic ? 6 : 9;

  return (
    <g>
      {/* Core weld glow */}
      <circle cx={cx} cy={cy} r={5}
        fill="#FF8C00"
        style={{ animation: `weld-pulse ${erratic ? '0.4s' : '0.6s'} ease-in-out ${delay}s infinite` }}
      />
      {/* Bright core */}
      <circle cx={cx} cy={cy} r={2.5}
        fill="#FFF5D0"
        style={{ animation: `weld-pulse ${erratic ? '0.3s' : '0.5s'} ease-in-out ${delay + 0.05}s infinite`, opacity: 0.9 }}
      />
      {/* Halo glow */}
      <circle cx={cx} cy={cy} r={10}
        fill="#FF8C00" opacity="0.12"
        style={{ animation: `weld-pulse 0.6s ease-in-out ${delay}s infinite` }}
      />
      {/* Spark rays */}
      {Array.from({ length: sparkCount }).map((_, i) => {
        const angle = (i / sparkCount) * Math.PI * 2;
        const len = baseRadius + (erratic ? 3 : 0);
        return (
          <line
            key={i}
            x1={cx} y1={cy}
            x2={cx + Math.cos(angle) * len}
            y2={cy + Math.sin(angle) * len}
            stroke={i % 2 === 0 ? '#FFA500' : '#FFD700'}
            strokeWidth={erratic ? '1' : '1.5'}
            strokeLinecap="round"
            style={{ animation: `spark-ray 0.${erratic ? 3 : 4}s ease-out ${delay + i * 0.07}s infinite` }}
          />
        );
      })}
    </g>
  );
}

// ── Robotic arm — amber colored ───────────────────────────────

function RoboticArm({ x, y, flipX = false, flipY = false, status, delay }: {
  x: number; y: number; flipX?: boolean; flipY?: boolean;
  status: StationState['status']; delay: number;
}) {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  const armColor =
    status === 'ok'       ? '#5A3A08' :
    status === 'warning'  ? '#7A5A00' :
    status === 'critical' ? '#7A1A00' :
    status === 'repairing'? '#1E3A6E' :
                            '#2D2520';
  const jointColor =
    status === 'ok'       ? '#C87818' :
    status === 'warning'  ? '#E6A020' :
    status === 'critical' ? '#EF4444' :
    status === 'repairing'? '#3B82F6' :
                            '#4A3A28';

  const isMoving = status === 'ok' || status === 'warning';
  const isLifted = status === 'repairing';

  return (
    <g transform={`translate(${x},${y}) scale(${sx},${sy})`}>
      {/* Base mount */}
      <rect x={-6} y={-3} width={12} height={6} rx={2} fill={armColor} stroke={jointColor} strokeWidth="1" />
      {/* Vertical segment */}
      <g style={isMoving ? {
        animation: `arm-sway-v 2s ease-in-out ${delay}s infinite`,
        transformOrigin: '0px 0px',
      } : isLifted ? { transform: 'rotate(-20deg)' } : undefined}>
        <rect x={-3} y={-28} width={6} height={28} rx={2} fill={armColor} stroke={jointColor} strokeWidth="0.5" opacity="0.9" />
        {/* Elbow joint */}
        <circle cx={0} cy={-28} r={4} fill={jointColor} opacity="0.9" />
        {/* Horizontal segment */}
        <g style={isMoving ? {
          animation: `arm-sway-h 1.8s ease-in-out ${delay + 0.3}s infinite`,
          transformOrigin: '0px -28px',
        } : undefined}>
          <rect x={0} y={-31} width={22} height={6} rx={2} fill={armColor} stroke={jointColor} strokeWidth="0.5" opacity="0.9" />
          {/* Weld tip */}
          <circle cx={22} cy={-28} r={3} fill={jointColor} />
          <line x1={22} y1={-28} x2={25} y2={-23} stroke={jointColor} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

// ── Maintenance worker ─────────────────────────────────────────

function MaintenanceWorker({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      {/* Hard hat — amber */}
      <ellipse cx={0} cy={-22} rx={7} ry={4} fill="#F0C020" />
      <rect x={-5} y={-20} width={10} height={3} rx={1} fill="#D97706" />
      {/* Head */}
      <circle cx={0} cy={-16} r={5} fill="#C4976A" />
      {/* Body — blue uniform */}
      <rect x={-6} y={-10} width={12} height={14} rx={2} fill="#3050A0" />
      {/* Legs */}
      <rect x={-5} y={4} width={4} height={10} rx={1} fill="#243880" />
      <rect x={1} y={4} width={4} height={10} rx={1} fill="#243880" />
      {/* Arms */}
      <rect x={-10} y={-9} width={4} height={10} rx={1} fill="#3050A0" transform="rotate(20,-8,-4)" />
      <rect x={6} y={-9} width={4} height={10} rx={1} fill="#3050A0" transform="rotate(-10,8,-4)" />
      {/* Tool */}
      <rect x={8} y={-4} width={12} height={2} rx={1} fill="#6B7280" />
    </g>
  );
}

// ── Car body top-down — warm dark tones ───────────────────────

function CarBodyTopDown({ status }: { status: StationState['status'] }) {
  const bodyColor =
    status === 'offline'  ? '#1A1410' :
    status === 'critical' ? '#1C0A0A' : '#0E1A28';
  const strokeColor =
    status === 'ok'       ? '#2B6CB0' :
    status === 'warning'  ? '#7A5A00' :
    status === 'critical' ? '#7A1A1A' :
    status === 'repairing'? '#1E3A6E' :
                            '#2A2010';

  return (
    <g>
      {/* Assembly jig rails */}
      <rect x={40} y={105} width={320} height={8} rx={2} fill="#100E08" stroke="#3D3425" strokeWidth="1" />
      <rect x={40} y={147} width={320} height={8} rx={2} fill="#100E08" stroke="#3D3425" strokeWidth="1" />
      {/* Rail crossbeams */}
      {[80, 140, 200, 260, 320].map((bx) => (
        <rect key={bx} x={bx} y={105} width={6} height={58} fill="#141008" stroke="#3D3425" strokeWidth="0.5" opacity="0.8" />
      ))}
      {/* Floor marking strips */}
      <rect x={40} y={103} width={320} height={2} fill="#C8A820" opacity="0.3" />
      <rect x={40} y={155} width={320} height={2} fill="#C8A820" opacity="0.3" />

      {/* Car body — main hull */}
      <rect x={58} y={108} width={284} height={44} rx={8}
        fill={bodyColor} stroke={strokeColor} strokeWidth="2" />

      {/* Cabin/roof outline */}
      <rect x={100} y={112} width={200} height={36} rx={6}
        fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.7" />

      {/* Windshield */}
      <line x1={110} y1={120} x2={290} y2={120}
        stroke={strokeColor} strokeWidth="1" opacity="0.4" />

      {/* Rear window */}
      <line x1={110} y1={140} x2={290} y2={140}
        stroke={strokeColor} strokeWidth="1" opacity="0.4" />

      {/* Door line */}
      <line x1={190} y1={112} x2={190} y2={148}
        stroke={strokeColor} strokeWidth="1" opacity="0.35" />

      {/* Hood */}
      <path d={`M 58,112 L 100,112 L 100,148 L 58,148`}
        fill={bodyColor} stroke={strokeColor} strokeWidth="1.5" opacity="0.8" />

      {/* Trunk */}
      <path d={`M 300,112 L 342,112 L 342,148 L 300,148`}
        fill={bodyColor} stroke={strokeColor} strokeWidth="1.5" opacity="0.8" />

      {/* Wheel arches */}
      <ellipse cx={80}  cy={118} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx={320} cy={118} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx={80}  cy={142} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx={320} cy={142} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />

      {/* Wheel fills */}
      <ellipse cx={80}  cy={118} rx={10} ry={5} fill="#0A0F18" stroke="#2A2010" strokeWidth="1" opacity="0.9" />
      <ellipse cx={320} cy={118} rx={10} ry={5} fill="#0A0F18" stroke="#2A2010" strokeWidth="1" opacity="0.9" />
      <ellipse cx={80}  cy={142} rx={10} ry={5} fill="#0A0F18" stroke="#2A2010" strokeWidth="1" opacity="0.9" />
      <ellipse cx={320} cy={142} rx={10} ry={5} fill="#0A0F18" stroke="#2A2010" strokeWidth="1" opacity="0.9" />
    </g>
  );
}

// ── Main scene ────────────────────────────────────────────────

export function WeldingScene({ station, archetype }: WeldingSceneProps): React.ReactElement {
  const svgRef = useRef<SVGSVGElement>(null);

  const weldPoints = [
    { cx: 80,  cy: 118, delay: 0.0 },
    { cx: 320, cy: 118, delay: 0.3 },
    { cx: 80,  cy: 142, delay: 0.6 },
    { cx: 320, cy: 142, delay: 0.9 },
    { cx: 190, cy: 112, delay: 0.45 },
    { cx: 190, cy: 148, delay: 0.75 },
  ];

  const isFastening = archetype === 'fastening';
  const isAlignment = archetype === 'alignment';
  const isOffline   = station.status === 'offline';
  const isCritical  = station.status === 'critical';
  const isRepairing = station.status === 'repairing';
  const isWarning   = station.status === 'warning';
  const isOk        = station.status === 'ok';
  const sparksActive = isOk || isWarning;

  const laserOpacity = isAlignment && isOk ? 0.7 : isAlignment && isWarning ? 0.4 : 0;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 260"
      className="w-full h-full"
      style={{ background: 'transparent' }}
    >
      <style>{`
        @keyframes weld-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.2; transform: scale(0.4); }
        }
        @keyframes spark-ray {
          0%   { opacity: 1; }
          60%  { opacity: 0.8; }
          100% { opacity: 0; }
        }
        @keyframes arm-sway-v {
          0%, 100% { transform: rotate(0deg); }
          25%       { transform: rotate(3deg); }
          75%       { transform: rotate(-2deg); }
        }
        @keyframes arm-sway-h {
          0%, 100% { transform: rotate(0deg); }
          30%       { transform: rotate(-4deg); }
          70%       { transform: rotate(2deg); }
        }
        @keyframes laser-scan {
          0%, 100% { opacity: 0.7; stroke-dashoffset: 0; }
          50%       { opacity: 0.3; stroke-dashoffset: 20; }
        }
        @keyframes bolt-tighten {
          0%, 100% { transform: rotate(0deg); }
          25%       { transform: rotate(90deg); }
          50%       { transform: rotate(180deg); }
          75%       { transform: rotate(270deg); }
        }
        @keyframes critical-flash {
          0%, 100% { opacity: 0.1; }
          50%       { opacity: 0.35; }
        }
      `}</style>

      {/* Floor — warm dark concrete */}
      <defs>
        <pattern id="floor-grid-w" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1C1612" strokeWidth="0.5" />
        </pattern>
        {/* Floor marking pattern */}
        <pattern id="floor-stripes" width="40" height="20" patternUnits="userSpaceOnUse">
          <rect width="40" height="20" fill="#100E08" />
          <line x1="0" y1="0" x2="20" y2="20" stroke="#1C1612" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="400" height="260" fill="#100E08" />
      <rect width="400" height="260" fill="url(#floor-grid-w)" opacity="0.8" />

      {/* Concrete floor near stations */}
      <rect x="0" y="90" width="400" height="80" fill="#12100A" opacity="0.4" />

      {/* Zone label */}
      <text x="8" y="16" fill="#3D3425" fontSize="8" fontFamily="monospace" fontWeight="bold" letterSpacing="2">
        BODY SHOP / {archetype.toUpperCase()}
      </text>

      {/* Critical overlay */}
      {isCritical && (
        <rect width="400" height="260" fill="#EF4444"
          style={{ animation: 'critical-flash 1s ease-in-out infinite' }}
        />
      )}

      {/* Car body */}
      <CarBodyTopDown status={station.status} />

      {/* Alignment lasers */}
      {isAlignment && (
        <g opacity={laserOpacity}>
          <line x1={40} y1={130} x2={360} y2={130}
            stroke="#00FF88" strokeWidth="1.5" strokeDasharray="5 3"
            style={{ animation: 'laser-scan 2s ease-in-out infinite' }} />
          <line x1={200} y1={90} x2={200} y2={170}
            stroke="#00FF88" strokeWidth="1.5" strokeDasharray="5 3"
            style={{ animation: 'laser-scan 2s ease-in-out 1s infinite' }} />
          <circle cx={200} cy={130} r={6} fill="none" stroke="#00FF88" strokeWidth="1"
            style={{ animation: 'laser-scan 1.5s ease-in-out 0.5s infinite' }} />
        </g>
      )}

      {/* Robotic arms — amber colored */}
      <RoboticArm x={58}  y={105} flipX={false} flipY={false} status={station.status} delay={0.0} />
      <RoboticArm x={342} y={105} flipX={true}  flipY={false} status={station.status} delay={0.5} />
      <RoboticArm x={58}  y={155} flipX={false} flipY={true}  status={station.status} delay={0.25} />
      <RoboticArm x={342} y={155} flipX={true}  flipY={true}  status={station.status} delay={0.75} />

      {/* Fastening: bolt indicators */}
      {isFastening && !isOffline && (
        <g>
          {weldPoints.slice(0, 4).map((pt, i) => (
            <g key={i} transform={`translate(${pt.cx},${pt.cy})`}>
              <circle r={5} fill="none" stroke="#B4A882" strokeWidth="1.5" opacity="0.7" />
              <line x1={-5} y1={0} x2={5} y2={0} stroke="#B4A882" strokeWidth="1" opacity="0.6" />
              <line x1={0} y1={-5} x2={0} y2={5} stroke="#B4A882" strokeWidth="1" opacity="0.6" />
              {isOk && (
                <circle r={2} fill="#22C55E"
                  style={{ animation: `bolt-tighten 0.8s linear ${pt.delay}s infinite`, transformOrigin: '0px 0px' }} />
              )}
            </g>
          ))}
        </g>
      )}

      {/* Weld sparks */}
      {!isFastening && !isAlignment && sparksActive && weldPoints.map((pt, i) => (
        <SparkCluster
          key={i}
          cx={pt.cx} cy={pt.cy}
          delay={pt.delay}
          active={true}
          erratic={isWarning}
        />
      ))}

      {/* Repairing: maintenance worker */}
      {isRepairing && (
        <>
          <MaintenanceWorker x={165} y={180} />
          <circle cx={58} cy={105} r={18} fill="none"
            stroke="#3B82F6" strokeWidth="2" strokeDasharray="40 20"
            style={{ animation: 'bolt-tighten 2s linear infinite', transformOrigin: '58px 105px' }} />
          <text x={130} y={210} fill="#3B82F6" fontSize="8" fontFamily="monospace" letterSpacing="1" textAnchor="middle">
            MAINTENANCE IN PROGRESS
          </text>
        </>
      )}

      {/* Offline overlay */}
      {isOffline && (
        <rect width="400" height="260" fill="#000000" opacity="0.65" />
      )}

      {/* Critical warning */}
      {isCritical && (
        <g transform="translate(200,130)">
          <line x1={-20} y1={-20} x2={20} y2={20} stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <line x1={20}  y1={-20} x2={-20} y2={20} stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <text x={0} y={45} fill="#EF4444" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle" letterSpacing="2">
            STATION FAULT
          </text>
        </g>
      )}

      {/* Health bar — amber filled */}
      <rect x={40} y={240} width={320} height={4} rx={2} fill="#100E08" stroke="#3D3425" strokeWidth="0.5" />
      <rect x={40} y={240}
        width={Math.max(0, (station.health / 100) * 320)}
        height={4} rx={2}
        fill={
          station.health > 65 ? '#22C55E' :
          station.health > 35 ? '#F59E0B' : '#EF4444'
        }
        opacity="0.85"
      />
      <text x={40} y={255} fill="#3D3425" fontSize="7" fontFamily="monospace">
        HEALTH {Math.round(station.health)}%
      </text>
      <text x={360} y={255} fill="#3D3425" fontSize="7" fontFamily="monospace" textAnchor="end">
        WEAR {Math.round(station.wear * 100)}%
      </text>
    </svg>
  );
}
