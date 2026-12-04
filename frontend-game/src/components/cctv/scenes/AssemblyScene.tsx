// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Assembly Scene (CCTV)
// Covers final zone archetypes: torque, electrical, fluid_fill,
//   trim, inspection, final_test
// Side/angled view of car at assembly station
// ============================================================

import React from 'react';
import type { StationState, StationArchetype } from '../../../game/types';

interface AssemblySceneProps {
  station: StationState;
  archetype: StationArchetype;
}

// ── Shared car side silhouette ────────────────────────────────

function AssemblyCarProfile({ status, hoodOpen = false, panelOpen = false }: {
  status: StationState['status'];
  hoodOpen?: boolean;
  panelOpen?: boolean;
}) {
  const bodyFill =
    status === 'offline' ? '#0A0C10' :
    status === 'critical'? '#120808' : '#0D1520';
  const stroke =
    status === 'ok'       ? '#1E4060' :
    status === 'warning'  ? '#604010' :
    status === 'critical' ? '#601010' :
    status === 'repairing'? '#102050' :
                            '#1A2030';

  return (
    <g>
      {/* Shadow */}
      <ellipse cx={200} cy={192} rx={120} ry={5} fill="#000" opacity="0.35" />

      {/* Body */}
      <path
        d={`M 85,185 L 85,155 Q 85,145 95,142 L 132,135
            Q 148,120 162,118 L 238,118
            Q 254,118 268,133 L 302,145
            Q 310,148 312,155 L 312,185 Z`}
        fill={bodyFill} stroke={stroke} strokeWidth="2"
      />

      {/* Cabin */}
      <path
        d={`M 148,138 Q 155,122 168,120 L 232,120
            Q 246,120 258,133 L 258,152 L 148,152 Z`}
        fill={status === 'offline' ? '#060810' : '#080F20'}
        stroke={stroke} strokeWidth="1.5"
      />
      <line x1={204} y1={120} x2={204} y2={152} stroke={stroke} strokeWidth="1" opacity="0.4" />

      {/* Hood */}
      {hoodOpen ? (
        /* Hood open — tilted up */
        <g>
          <path
            d={`M 85,145 L 148,138 L 148,152 L 85,158 Z`}
            fill="#0A1428" stroke="#3B82F6" strokeWidth="1.5" opacity="0.9"
          />
          {/* Hood panel tilted open */}
          <rect x={62} y={110} width={62} height={8} rx={2}
            fill="#0E1A28" stroke="#3B82F6" strokeWidth="1"
            transform="rotate(-40, 85, 145)"
          />
        </g>
      ) : (
        <path d={`M 85,145 L 148,138 L 148,152 L 85,158 Z`}
          fill={bodyFill} stroke={stroke} strokeWidth="1.5" />
      )}

      {/* Panel open (side) */}
      {panelOpen && (
        <rect x={204} y={150} width={48} height={30} rx={2}
          fill="#0A1428" stroke="#3B82F6" strokeWidth="1"
          transform="rotate(15, 204, 185)"
        />
      )}

      {/* Wheels */}
      <circle cx={122} cy={183} r={22} fill="#060A10" stroke="#1A2535" strokeWidth="2" />
      <circle cx={122} cy={183} r={12} fill="#0A0F18" stroke="#1E2D4A" strokeWidth="1" />
      <circle cx={122} cy={183} r={4}  fill="#1A2535" />

      <circle cx={276} cy={183} r={22} fill="#060A10" stroke="#1A2535" strokeWidth="2" />
      <circle cx={276} cy={183} r={12} fill="#0A0F18" stroke="#1E2D4A" strokeWidth="1" />
      <circle cx={276} cy={183} r={4}  fill="#1A2535" />

      {/* Door line */}
      <line x1={148} y1={152} x2={148} y2={180} stroke={stroke} strokeWidth="1" opacity="0.35" />

      {/* Bumpers */}
      <path d="M 85,160 Q 76,165 78,174 L 85,174" fill="none" stroke={stroke} strokeWidth="1.5" />
      <path d="M 312,160 Q 322,165 320,174 L 312,174" fill="none" stroke={stroke} strokeWidth="1.5" />
    </g>
  );
}

// ── Torque wrench arm ─────────────────────────────────────────

function TorqueArm({ active, x, y, angle = 0 }: { active: boolean; x: number; y: number; angle?: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      {/* Mount rail */}
      <rect x={-6} y={-60} width={12} height={60} rx={3}
        fill="#0E1620" stroke="#2A3A50" strokeWidth="1" />
      {/* Arm */}
      <g style={active ? {
        animation: 'torque-rotate 1.2s ease-in-out infinite',
        transformOrigin: `0px 0px`,
      } : { transform: `rotate(${angle}deg)` }}>
        <rect x={-4} y={-40} width={8} height={40} rx={2}
          fill="#1A2535" stroke="#3B82F6" strokeWidth="1" />
        {/* Torque head */}
        <rect x={-8} y={-44} width={16} height={8} rx={2}
          fill="#2A3A50" stroke="#60A5FA" strokeWidth="1.5" />
        {/* Socket */}
        <circle cx={0} cy={-40} r={4} fill="#0A1018" stroke="#60A5FA" strokeWidth="1" />
      </g>
      {/* Active rotation indicator */}
      {active && (
        <circle cx={0} cy={0} r={8} fill="none" stroke="#3B82F6" strokeWidth="1"
          strokeDasharray="8 4"
          style={{ animation: 'torque-rotate 0.8s linear infinite', transformOrigin: '0px 0px' }}
        />
      )}
    </g>
  );
}

// ── Electrical connector harness ──────────────────────────────

function ElectricalHarness({ active }: { active: boolean }) {
  const lineColor = active ? '#F59E0B' : '#2A3545';
  const pulseAnim = { animation: 'wire-pulse 1.5s ease-in-out infinite' };

  return (
    <g>
      {/* Main harness trunk */}
      <path d="M 310,90 Q 280,100 260,120 Q 248,135 245,152"
        fill="none" stroke={lineColor} strokeWidth="3" strokeLinecap="round"
        style={active ? pulseAnim : undefined}
      />
      {/* Sub-harness branches */}
      {active && (
        <>
          <path d="M 275,105 Q 265,115 262,130"
            fill="none" stroke="#FCD34D" strokeWidth="1.5"
            style={{ animation: 'wire-pulse 1.5s ease-in-out 0.3s infinite' }}
          />
          <path d="M 265,115 Q 250,122 248,140"
            fill="none" stroke="#FCD34D" strokeWidth="1.5"
            style={{ animation: 'wire-pulse 1.5s ease-in-out 0.6s infinite' }}
          />
        </>
      )}
      {/* Connector plug at end */}
      <rect x={237} y={148} width={16} height={8} rx={2}
        fill={active ? '#1E3A6A' : '#1A2030'}
        stroke={active ? '#60A5FA' : '#2A3545'} strokeWidth="1.5"
      />
      {/* Power supply box */}
      <rect x={295} y={72} width={38} height={28} rx={3}
        fill="#0A1018" stroke={active ? '#F59E0B' : '#2A3545'} strokeWidth="1.5"
      />
      <text x={314} y={82} fill={active ? '#FCD34D' : '#3A4A5A'} fontSize="6" fontFamily="monospace" textAnchor="middle">
        PWR
      </text>
      {/* LED indicators on box */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={304 + i * 8} cy={90} r={2}
          fill={active ? (i === 0 ? '#10B981' : i === 1 ? '#F59E0B' : '#3B82F6') : '#1A2030'}
          style={active ? { animation: `wire-pulse 1s ease-in-out ${i * 0.3}s infinite` } : undefined}
        />
      ))}
    </g>
  );
}

// ── Fluid fill lines ──────────────────────────────────────────

function FluidFillLines({ active, hoodOpen: _hoodOpen }: { active: boolean; hoodOpen: boolean }) {
  const fluids = [
    { x: 100, label: 'OIL',    color: '#78350F', fillColor: '#92400E' },
    { x: 118, label: 'COOL',   color: '#1E3A6A', fillColor: '#3B82F6' },
    { x: 136, label: 'BRAKE',  color: '#5A1A1A', fillColor: '#EF4444' },
  ];

  return (
    <g>
      {/* Fill reservoir gantry */}
      <rect x={58} y={58} width={90} height={12} rx={3}
        fill="#0A1018" stroke="#2A3545" strokeWidth="1.5"
      />
      <text x={103} y={67} fill="#2A3545" fontSize="6" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
        FILL STATION
      </text>

      {/* Fill lines per fluid */}
      {fluids.map((f, i) => (
        <g key={i}>
          {/* Reservoir port */}
          <rect x={f.x - 5} y={56} width={10} height={18} rx={2}
            fill="#0A1018" stroke={active ? f.color : '#1A2535'} strokeWidth="1"
          />
          {/* Fill hose */}
          <path
            d={`M ${f.x},74 Q ${f.x},100 ${f.x + 10},130`}
            fill="none"
            stroke={active ? f.fillColor : '#1A2535'}
            strokeWidth={2.5}
            strokeLinecap="round"
            style={active ? {
              animation: `fluid-flow 1s ease-in-out ${i * 0.25}s infinite`,
              strokeDasharray: '6 4',
            } : undefined}
          />
          {/* Fill label */}
          <text x={f.x} y={50} fill={active ? f.color : '#1A2535'}
            fontSize="5" fontFamily="monospace" textAnchor="middle" letterSpacing="0.5">
            {f.label}
          </text>
        </g>
      ))}
    </g>
  );
}

// ── Inspection scanner gates ──────────────────────────────────

function InspectionGates({ active }: { active: boolean }) {
  return (
    <g>
      {/* Gate frame left */}
      <rect x={56} y={40} width={8} height={158} rx={2}
        fill="#0A1018" stroke={active ? '#10B981' : '#1A2535'} strokeWidth="1.5"
      />
      {/* Gate frame right */}
      <rect x={336} y={40} width={8} height={158} rx={2}
        fill="#0A1018" stroke={active ? '#10B981' : '#1A2535'} strokeWidth="1.5"
      />
      {/* Gate top bar */}
      <rect x={56} y={40} width={292} height={8} rx={2}
        fill="#0A1018" stroke={active ? '#10B981' : '#1A2535'} strokeWidth="1.5"
      />
      {/* Scanner beam */}
      {active && (
        <rect x={60} y={40} width={284} height={2}
          fill="#10B981" opacity="0.7"
          style={{ animation: 'scan-sweep 2.5s linear infinite' }}
        />
      )}
      {/* Scan indicators on top bar */}
      {[100, 160, 220, 280].map((ix) => (
        <circle key={ix} cx={ix} cy={44} r={3}
          fill={active ? '#10B981' : '#1A2535'}
          style={active ? { animation: `wire-pulse 1.2s ease-in-out ${ix * 0.003}s infinite` } : undefined}
        />
      ))}
      {/* Gate label */}
      <text x={200} y={36} fill={active ? '#10B981' : '#1A2535'}
        fontSize="7" fontFamily="monospace" textAnchor="middle" letterSpacing="2">
        QUALITY GATE
      </text>
    </g>
  );
}

// ── Final test dynamometer ────────────────────────────────────

function Dynamometer({ active }: { active: boolean }) {
  return (
    <g>
      {/* Dyno rollers under car */}
      <rect x={80} y={190} width={240} height={18} rx={3}
        fill="#080E18" stroke={active ? '#3B82F6' : '#1A2535'} strokeWidth="1.5"
      />
      {/* Rollers */}
      {[106, 160, 214, 268].map((rx) => (
        <g key={rx}>
          <ellipse cx={rx} cy={199} rx={18} ry={5}
            fill="#0A1018" stroke={active ? '#2A4060' : '#1A2535'} strokeWidth="1.5"
          />
          {active && (
            <ellipse cx={rx} cy={199} rx={12} ry={3}
              fill="none" stroke="#3B82F6" strokeWidth="1"
              style={{ animation: `torque-rotate 0.5s linear ${rx * 0.001}s infinite`, transformOrigin: `${rx}px 199px` }}
            />
          )}
        </g>
      ))}
      {/* Load cell readout */}
      <rect x={148} y={214} width={104} height={28} rx={3}
        fill="#040810" stroke={active ? '#3B82F6' : '#1A2535'} strokeWidth="1.5"
      />
      <text x={200} y={224} fill={active ? '#60A5FA' : '#1A2535'}
        fontSize="6" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
        DYNO OUTPUT
      </text>
      <text x={200} y={235} fill={active ? '#93C5FD' : '#1A2535'}
        fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
        {active ? '124 kW' : '—'}
      </text>
    </g>
  );
}

// ── Main scene ────────────────────────────────────────────────

export function AssemblyScene({ station, archetype }: AssemblySceneProps): React.ReactElement {
  const isOk       = station.status === 'ok';
  const isWarning  = station.status === 'warning';
  const isCritical = station.status === 'critical';
  const isOffline  = station.status === 'offline';
  const isRepair   = station.status === 'repairing';

  const active = isOk || isWarning;

  const hoodOpen = archetype === 'torque' || archetype === 'electrical' ||
                   archetype === 'fluid_fill' || isRepair;
  const panelOpen = archetype === 'electrical' && active;

  return (
    <svg viewBox="0 0 400 260" className="w-full h-full" style={{ background: 'transparent' }}>
      <style>{`
        @keyframes torque-rotate {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes wire-pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
        @keyframes fluid-flow {
          from { stroke-dashoffset: 0; }
          to   { stroke-dashoffset: -20; }
        }
        @keyframes scan-sweep {
          0%   { transform: translateY(0px); opacity: 0.7; }
          45%  { opacity: 1; }
          50%  { transform: translateY(150px); opacity: 0.7; }
          55%  { opacity: 0; }
          56%  { transform: translateY(0px); opacity: 0; }
          60%  { opacity: 0.7; }
          100% { transform: translateY(0px); opacity: 0.7; }
        }
        @keyframes critical-flash {
          0%, 100% { opacity: 0.1; }
          50%       { opacity: 0.35; }
        }
        @keyframes trim-move {
          0%, 100% { transform: translateX(0); }
          50%       { transform: translateX(4px); }
        }
      `}</style>

      <defs>
        <pattern id="floor-grid-a" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0D1520" strokeWidth="0.5" />
        </pattern>
      </defs>

      {/* Floor */}
      <rect width="400" height="260" fill="url(#floor-grid-a)" opacity="0.5" />

      {/* Zone label */}
      <text x="8" y="16" fill="#1E3A5A" fontSize="8" fontFamily="monospace" fontWeight="bold" letterSpacing="2">
        FINAL ASSEMBLY / {archetype.toUpperCase().replace('_', ' ')}
      </text>

      {/* Critical overlay */}
      {isCritical && (
        <rect width="400" height="260" fill="#EF4444"
          style={{ animation: 'critical-flash 1s ease-in-out infinite' }} />
      )}

      {/* Assembly lift platform */}
      <rect x={56} y={188} width={288} height={10} rx={2} fill="#080E18" stroke="#1A2535" strokeWidth="1" />
      <rect x={148} y={196} width={12} height={22} rx={2} fill="#0A1018" stroke="#1A2535" strokeWidth="1" />
      <rect x={240} y={196} width={12} height={22} rx={2} fill="#0A1018" stroke="#1A2535" strokeWidth="1" />

      {/* Archetype-specific equipment */}
      {(archetype === 'torque') && (
        <g>
          <TorqueArm active={active && !isRepair} x={130} y={118} />
          <TorqueArm active={active && !isRepair} x={260} y={118} angle={30} />
          {/* Torque spec readout */}
          <rect x={156} y={58} width={88} height={22} rx={3}
            fill="#040810" stroke={active ? '#3B82F6' : '#1A2535'} strokeWidth="1"
          />
          <text x={200} y={67} fill={active ? '#60A5FA' : '#1A2535'}
            fontSize="6" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
            TORQUE SPEC
          </text>
          <text x={200} y={76} fill={active ? '#93C5FD' : '#1A2535'}
            fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
            {active ? '25 Nm' : '—'}
          </text>
        </g>
      )}

      {(archetype === 'electrical') && (
        <ElectricalHarness active={active} />
      )}

      {(archetype === 'fluid_fill') && (
        <FluidFillLines active={active} hoodOpen={hoodOpen} />
      )}

      {(archetype === 'trim') && active && (
        <g>
          {/* Worker with trim tool */}
          <circle cx={140} cy={130} r={5} fill="#C4976A" />
          <rect x={136} y={135} width={8} height={12} rx={1} fill="#1E40AF" />
          <rect x={128} y={134} width={12} height={2} rx={1} fill="#6B7280"
            style={{ animation: 'trim-move 1s ease-in-out infinite' }}
          />
          {/* Trim strip guides */}
          {[150, 155, 160].map((ty) => (
            <line key={ty} x1={148} y1={ty} x2={260} y2={ty}
              stroke="#2A3A50" strokeWidth="1" strokeDasharray="8 4"
            />
          ))}
          {/* Second worker */}
          <circle cx={260} cy={130} r={5} fill="#C4976A" />
          <rect x={256} y={135} width={8} height={12} rx={1} fill="#1E40AF" />
        </g>
      )}

      {(archetype === 'inspection') && (
        <InspectionGates active={active} />
      )}

      {(archetype === 'final_test') && (
        <Dynamometer active={active} />
      )}

      {/* Car body */}
      <AssemblyCarProfile status={station.status} hoodOpen={hoodOpen} panelOpen={panelOpen} />

      {/* Repairing indicator */}
      {isRepair && (
        <>
          <circle cx={200} cy={80} r={18} fill="none"
            stroke="#3B82F6" strokeWidth="2" strokeDasharray="10 5"
            style={{ animation: 'torque-rotate 2s linear infinite', transformOrigin: '200px 80px' }}
          />
          <text x={200} y={72} fill="#3B82F6" fontSize="7" fontFamily="monospace" textAnchor="middle">
            SVC
          </text>
          <text x={200} y={83} fill="#3B82F6" fontSize="7" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
            IN PROGRESS
          </text>
          <text x={200} y={215} fill="#3B82F6" fontSize="8" fontFamily="monospace" textAnchor="middle" letterSpacing="1">
            MAINTENANCE IN PROGRESS
          </text>
        </>
      )}

      {/* Offline overlay */}
      {isOffline && (
        <rect width="400" height="260" fill="#000000" opacity="0.65" />
      )}

      {/* Critical halt */}
      {isCritical && (
        <g transform="translate(200,100)">
          <polygon points="0,-22 18,10 -18,10" fill="none" stroke="#EF4444" strokeWidth="3" />
          <line x1={0} y1={-13} x2={0} y2={-2} stroke="#EF4444" strokeWidth="2.5" />
          <circle cx={0} cy={5} r={2} fill="#EF4444" />
          <text x={0} y={34} fill="#EF4444" fontSize="9" fontFamily="monospace"
            fontWeight="bold" textAnchor="middle" letterSpacing="2">
            ASSEMBLY FAULT
          </text>
        </g>
      )}

      {/* Health bar */}
      <rect x={40} y={240} width={320} height={4} rx={2} fill="#0A1018" />
      <rect x={40} y={240}
        width={Math.max(0, (station.health / 100) * 320)}
        height={4} rx={2}
        fill={station.health > 65 ? '#10B981' : station.health > 35 ? '#F59E0B' : '#EF4444'}
        opacity="0.8"
      />
      <text x={40} y={255} fill="#1E3A5A" fontSize="7" fontFamily="monospace">
        HEALTH {Math.round(station.health)}%
      </text>
      <text x={360} y={255} fill="#1E3A5A" fontSize="7" fontFamily="monospace" textAnchor="end">
        UTILIZATION {Math.round(station.utilization * 100)}%
      </text>
    </svg>
  );
}
