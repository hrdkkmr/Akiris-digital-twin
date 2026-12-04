// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Welding Scene (CCTV)
// Covers body zone archetypes: welding, fastening, alignment
// Top-down slightly isometric view of car body on jig
// ============================================================

import React, { useRef } from 'react';
import type { StationState, StationArchetype } from '../../../game/types';

interface WeldingSceneProps {
  station: StationState;
  archetype: StationArchetype;
}

// ── Weld spark cluster at a point ─────────────────────────────

interface SparkClusterProps {
  cx: number;
  cy: number;
  delay: number;
  active: boolean;
  erratic?: boolean;
}

function SparkCluster({ cx, cy, delay, active, erratic = false }: SparkClusterProps) {
  if (!active) return null;

  const sparkCount = erratic ? 3 : 5;
  const baseRadius = erratic ? 6 : 8;

  return (
    <g>
      {/* Core weld point glow */}
      <circle
        cx={cx} cy={cy} r={4}
        fill="#FF8C00"
        style={{
          animation: `weld-pulse ${erratic ? '0.4s' : '0.6s'} ease-in-out ${delay}s infinite`,
        }}
      />
      {/* Bright core */}
      <circle
        cx={cx} cy={cy} r={2}
        fill="white"
        style={{
          animation: `weld-pulse ${erratic ? '0.3s' : '0.5s'} ease-in-out ${delay + 0.05}s infinite`,
          opacity: 0.9,
        }}
      />
      {/* Spark rays */}
      {Array.from({ length: sparkCount }).map((_, i) => {
        const angle = (i / sparkCount) * Math.PI * 2 + (erratic ? Math.random() * 0.5 : 0);
        const len = baseRadius + (erratic ? Math.random() * 4 : 0);
        return (
          <line
            key={i}
            x1={cx} y1={cy}
            x2={cx + Math.cos(angle) * len}
            y2={cy + Math.sin(angle) * len}
            stroke={i % 2 === 0 ? '#FFA500' : '#FFD700'}
            strokeWidth={erratic ? '1' : '1.5'}
            strokeLinecap="round"
            style={{
              animation: `spark-ray 0.${erratic ? 3 : 4}s ease-out ${delay + i * 0.07}s infinite`,
            }}
          />
        );
      })}
    </g>
  );
}

// ── Robotic arm L-shape ───────────────────────────────────────

interface RoboticArmProps {
  x: number;
  y: number;
  flipX?: boolean;
  flipY?: boolean;
  status: StationState['status'];
  delay: number;
}

function RoboticArm({ x, y, flipX = false, flipY = false, status, delay }: RoboticArmProps) {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  const armColor =
    status === 'ok'       ? '#1E6B9E' :
    status === 'warning'  ? '#7A5A00' :
    status === 'critical' ? '#7A0000' :
    status === 'repairing'? '#1E3A6E' :
                            '#2D3748';
  const jointColor =
    status === 'ok'       ? '#3B9FD4' :
    status === 'warning'  ? '#F59E0B' :
    status === 'critical' ? '#EF4444' :
    status === 'repairing'? '#3B82F6' :
                            '#475569';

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

// ── Maintenance worker figure ─────────────────────────────────

function MaintenanceWorker({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      {/* Hard hat */}
      <ellipse cx={0} cy={-22} rx={7} ry={4} fill="#F59E0B" />
      <rect x={-5} y={-20} width={10} height={3} rx={1} fill="#D97706" />
      {/* Head */}
      <circle cx={0} cy={-16} r={5} fill="#C4976A" />
      {/* Body */}
      <rect x={-6} y={-10} width={12} height={14} rx={2} fill="#1E40AF" />
      {/* Legs */}
      <rect x={-5} y={4} width={4} height={10} rx={1} fill="#1E3A8A" />
      <rect x={1} y={4} width={4} height={10} rx={1} fill="#1E3A8A" />
      {/* Arms */}
      <rect x={-10} y={-9} width={4} height={10} rx={1} fill="#1E40AF" transform="rotate(20,-8,-4)" />
      <rect x={6} y={-9} width={4} height={10} rx={1} fill="#1E40AF" transform="rotate(-10,8,-4)" />
      {/* Tool in hand */}
      <rect x={8} y={-4} width={12} height={2} rx={1} fill="#6B7280" />
    </g>
  );
}

// ── Car body outline (top-down, slightly isometric) ───────────

function CarBodyTopDown({ status }: { status: StationState['status'] }) {
  const bodyColor =
    status === 'offline' ? '#1A1E2A' :
    status === 'critical' ? '#1C0A0A' : '#0D1520';
  const strokeColor =
    status === 'ok'       ? '#2A5080' :
    status === 'warning'  ? '#5A4A00' :
    status === 'critical' ? '#5A1A1A' :
    status === 'repairing'? '#1E3A6E' :
                            '#1A2030';

  return (
    <g>
      {/* Assembly jig rails */}
      <rect x={40} y={105} width={320} height={8} rx={2} fill="#0A1018" stroke="#1E2D4A" strokeWidth="1" />
      <rect x={40} y={147} width={320} height={8} rx={2} fill="#0A1018" stroke="#1E2D4A" strokeWidth="1" />
      {/* Rail crossbeams */}
      {[80, 140, 200, 260, 320].map((bx) => (
        <rect key={bx} x={bx} y={105} width={6} height={58} fill="#0E1620" stroke="#1E2D4A" strokeWidth="0.5" opacity="0.8" />
      ))}

      {/* Car body — main hull */}
      <rect x={58} y={108} width={284} height={44} rx={8}
        fill={bodyColor} stroke={strokeColor} strokeWidth="2" />

      {/* Cabin/roof outline (slightly narrowed) */}
      <rect x={100} y={112} width={200} height={36} rx={6}
        fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.7" />

      {/* Windshield (front edge) */}
      <line x1={110} y1={120} x2={290} y2={120}
        stroke={strokeColor} strokeWidth="1" opacity="0.4" />

      {/* Rear window */}
      <line x1={110} y1={140} x2={290} y2={140}
        stroke={strokeColor} strokeWidth="1" opacity="0.4" />

      {/* Door lines */}
      <line x1={190} y1={112} x2={190} y2={148}
        stroke={strokeColor} strokeWidth="1" opacity="0.35" />

      {/* Hood (front) */}
      <path d={`M 58,112 L 100,112 L 100,148 L 58,148`}
        fill={bodyColor} stroke={strokeColor} strokeWidth="1.5" opacity="0.8" />

      {/* Trunk (rear) */}
      <path d={`M 300,112 L 342,112 L 342,148 L 300,148`}
        fill={bodyColor} stroke={strokeColor} strokeWidth="1.5" opacity="0.8" />

      {/* Wheel arches */}
      <ellipse cx={80}  cy={118} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx={320} cy={118} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx={80}  cy={142} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />
      <ellipse cx={320} cy={142} rx={16} ry={8} fill="none" stroke={strokeColor} strokeWidth="1.5" opacity="0.6" />

      {/* Wheel fills */}
      <ellipse cx={80}  cy={118} rx={10} ry={5} fill="#0A0F18" stroke="#1A2535" strokeWidth="1" opacity="0.9" />
      <ellipse cx={320} cy={118} rx={10} ry={5} fill="#0A0F18" stroke="#1A2535" strokeWidth="1" opacity="0.9" />
      <ellipse cx={80}  cy={142} rx={10} ry={5} fill="#0A0F18" stroke="#1A2535" strokeWidth="1" opacity="0.9" />
      <ellipse cx={320} cy={142} rx={10} ry={5} fill="#0A0F18" stroke="#1A2535" strokeWidth="1" opacity="0.9" />
    </g>
  );
}

// ── Main scene ────────────────────────────────────────────────

export function WeldingScene({ station, archetype }: WeldingSceneProps): React.ReactElement {
  const svgRef = useRef<SVGSVGElement>(null);

  // Weld points (corners + midpoints of jig contact)
  const weldPoints = [
    { cx: 80,  cy: 118, delay: 0.0 },
    { cx: 320, cy: 118, delay: 0.3 },
    { cx: 80,  cy: 142, delay: 0.6 },
    { cx: 320, cy: 142, delay: 0.9 },
    { cx: 190, cy: 112, delay: 0.45 },
    { cx: 190, cy: 148, delay: 0.75 },
  ];

  // For fastening: show bolt points differently
  const isFastening = archetype === 'fastening';
  const isAlignment = archetype === 'alignment';
  const isOffline   = station.status === 'offline';
  const isCritical  = station.status === 'critical';
  const isRepairing = station.status === 'repairing';
  const isWarning   = station.status === 'warning';
  const isOk        = station.status === 'ok';

  const sparksActive = isOk || isWarning;

  // Alignment laser beams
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
          0%   { opacity: 1; stroke-dashoffset: 0; }
          60%  { opacity: 0.8; }
          100% { opacity: 0; stroke-dashoffset: 12; }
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
        @keyframes erratic-sway {
          0%   { transform: rotate(0deg) translateX(0); }
          20%  { transform: rotate(8deg) translateX(2px); }
          40%  { transform: rotate(-5deg) translateX(-3px); }
          60%  { transform: rotate(12deg) translateX(1px); }
          80%  { transform: rotate(-3deg) translateX(-1px); }
          100% { transform: rotate(0deg) translateX(0); }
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
          0%, 100% { opacity: 0.15; }
          50%       { opacity: 0.4; }
        }
      `}</style>

      {/* Floor grid */}
      <defs>
        <pattern id="floor-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0D1520" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="400" height="260" fill="url(#floor-grid)" opacity="0.6" />

      {/* Zone label */}
      <text x="8" y="16" fill="#1E3A5A" fontSize="8" fontFamily="monospace" fontWeight="bold" letterSpacing="2">
        BODY SHOP / {archetype.toUpperCase()}
      </text>

      {/* Critical overlay */}
      {isCritical && (
        <rect width="400" height="260" fill="#EF4444"
          style={{ animation: 'critical-flash 1s ease-in-out infinite' }}
          rx="0" />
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
          {/* Crosshair center */}
          <circle cx={200} cy={130} r={6} fill="none" stroke="#00FF88" strokeWidth="1"
            style={{ animation: 'laser-scan 1.5s ease-in-out 0.5s infinite' }} />
        </g>
      )}

      {/* Robotic arms at four corners */}
      <RoboticArm x={58}  y={105} flipX={false} flipY={false} status={station.status} delay={0.0} />
      <RoboticArm x={342} y={105} flipX={true}  flipY={false} status={station.status} delay={0.5} />
      <RoboticArm x={58}  y={155} flipX={false} flipY={true}  status={station.status} delay={0.25} />
      <RoboticArm x={342} y={155} flipX={true}  flipY={true}  status={station.status} delay={0.75} />

      {/* Fastening: bolt indicators */}
      {isFastening && !isOffline && (
        <g>
          {weldPoints.slice(0, 4).map((pt, i) => (
            <g key={i} transform={`translate(${pt.cx},${pt.cy})`}>
              <circle r={5} fill="none" stroke="#94A3B8" strokeWidth="1.5" opacity="0.7" />
              <line x1={-5} y1={0} x2={5} y2={0} stroke="#94A3B8" strokeWidth="1" opacity="0.6" />
              <line x1={0} y1={-5} x2={0} y2={5} stroke="#94A3B8" strokeWidth="1" opacity="0.6" />
              {isOk && (
                <circle r={2} fill="#10B981"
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
          {/* Repair progress arc on one arm area */}
          <circle cx={58} cy={105} r={18} fill="none"
            stroke="#3B82F6" strokeWidth="2" strokeDasharray="40 20"
            style={{ animation: 'bolt-tighten 2s linear infinite', transformOrigin: '58px 105px' }} />
          <text x={130} y={210} fill="#3B82F6" fontSize="8" fontFamily="monospace" letterSpacing="1" textAnchor="middle">
            MAINTENANCE IN PROGRESS
          </text>
        </>
      )}

      {/* Offline: dark vignette */}
      {isOffline && (
        <rect width="400" height="260" fill="#000000" opacity="0.6" rx="0" />
      )}

      {/* Critical: warning X */}
      {isCritical && (
        <g transform="translate(200,130)">
          <line x1={-20} y1={-20} x2={20} y2={20} stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <line x1={20}  y1={-20} x2={-20} y2={20} stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <text x={0} y={45} fill="#EF4444" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle" letterSpacing="2">
            STATION FAULT
          </text>
        </g>
      )}

      {/* Health indicator bar at bottom */}
      <rect x={40} y={240} width={320} height={4} rx={2} fill="#0A1018" />
      <rect x={40} y={240}
        width={Math.max(0, (station.health / 100) * 320)}
        height={4} rx={2}
        fill={
          station.health > 65 ? '#10B981' :
          station.health > 35 ? '#F59E0B' : '#EF4444'
        }
        opacity="0.8"
      />
      <text x={40} y={255} fill="#1E3A5A" fontSize="7" fontFamily="monospace">
        HEALTH {Math.round(station.health)}%
      </text>
      <text x={360} y={255} fill="#1E3A5A" fontSize="7" fontFamily="monospace" textAnchor="end">
        WEAR {Math.round(station.wear * 100)}%
      </text>
    </svg>
  );
}
