// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Factory Overview Screen
// Standalone full-screen factory map — Aurora Motors Line A
// All 42 stations visible with status, health, incidents.
// ============================================================

import { motion } from 'framer-motion';
import { ArrowLeft, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react';
import { useGameStore } from '../game/state/gameStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useEconomyStore } from '../game/state/economyStore';
import { ZONE_LABELS, ZONE_STATIONS } from '../game/config/stations.config';
import type { StationId, StationStatus } from '../game/types';

// ── Helpers ───────────────────────────────────────────────────

function statusFill(status: StationStatus): string {
  switch (status) {
    case 'ok':        return '#10B981'; // green
    case 'warning':   return '#F59E0B'; // amber
    case 'critical':  return '#EF4444'; // red
    case 'offline':   return '#6B7280'; // grey
    case 'repairing': return '#3B82F6'; // blue
    default:          return '#374151';
  }
}

function statusStroke(status: StationStatus): string {
  switch (status) {
    case 'ok':        return '#059669';
    case 'warning':   return '#D97706';
    case 'critical':  return '#DC2626';
    case 'offline':   return '#4B5563';
    case 'repairing': return '#2563EB';
    default:          return '#374151';
  }
}

function healthColor(health: number): string {
  if (health >= 80) return '#10B981';
  if (health >= 50) return '#F59E0B';
  return '#EF4444';
}

function formatBalance(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000)     return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

// ── Station grid geometry ─────────────────────────────────────
// SVG viewBox: 0 0 1200 600
// 3 zone rows, each 180px tall. Station tiles: 24x24px
// Body:  S01–S12 → row 0 (12 stations, cols 0–11)
// Paint: S13–S24 → row 1 (12 stations, cols 0–11)
// Final: S25–S42 → row 2 (18 stations, cols 0–17)

const TILE_W    = 36;
const TILE_H    = 36;
const TILE_GAP  = 14;
const ZONE_Y    = [60, 240, 420];       // top of each zone's station row
const ZONE_STEP = TILE_W + TILE_GAP;    // 50px per column
const ZONE_X    = 40;                   // left margin

function tileX(col: number) { return ZONE_X + col * ZONE_STEP; }
function tileY(zoneRow: number) { return ZONE_Y[zoneRow]; }

// ── Conveyor line paths between consecutive stations ──────────
// We'll draw horizontal dotted lines between station centers in each zone.
function conveyorPath(zoneRow: number, stationCount: number): string {
  const y = tileY(zoneRow) + TILE_H / 2;
  const x0 = tileX(0) + TILE_W;
  const x1 = tileX(stationCount - 1);
  return `M ${x0} ${y} L ${x1} ${y}`;
}

// ═════════════════════════════════════════════════════════════
// FactoryOverviewScreen
// ═════════════════════════════════════════════════════════════

export function FactoryOverviewScreen() {
  const { navigateTo } = useGameStore((s) => ({ navigateTo: s.navigateTo }));
  const { stations, incidents, production, selectStation } = useFactoryStore((s) => ({
    stations:    s.stations,
    incidents:   s.incidents,
    production:  s.production,
    selectStation: s.selectStation,
  }));
  const { economy } = useEconomyStore();

  const stationMap = new Map(stations.map((s) => [s.id, s]));
  const activeIncidentStations = new Set(
    incidents.filter((i) => !i.resolved).map((i) => i.stationId),
  );

  const activeIncidents = incidents.filter((i) => !i.resolved);
  const avgHealth = stations.length > 0
    ? Math.round(stations.reduce((acc, s) => acc + s.health, 0) / stations.length)
    : 100;

  function handleStationClick(id: StationId) {
    selectStation(id);
    navigateTo('game');
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-game-bg flex flex-col overflow-hidden"
    >
      {/* ── Header bar ────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-game-border bg-game-panel flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigateTo('game')}
            className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors font-mono text-xs"
          >
            <ArrowLeft size={14} />
            BACK
          </button>
          <div className="w-px h-5 bg-game-border" />
          <div>
            <h1 className="font-display font-bold text-sm text-text-primary tracking-widest uppercase">
              Aurora Motors — Line A — Overview
            </h1>
            <p className="text-[10px] font-mono text-text-muted tracking-wider">
              42 Stations • Full Production Line
            </p>
          </div>
        </div>

        {/* Live status pills */}
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-mono font-semibold
            ${activeIncidents.length === 0
              ? 'border-status-ok/40 bg-status-ok/10 text-status-ok'
              : 'border-status-warning/40 bg-status-warning/10 text-status-warning'
            }`}
          >
            {activeIncidents.length === 0
              ? <><CheckCircle2 size={10} /> ALL NOMINAL</>
              : <><AlertTriangle size={10} /> {activeIncidents.length} ALERTS</>
            }
          </span>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-accent/40 bg-accent/10 text-accent-bright text-[10px] font-mono font-semibold">
            <TrendingUp size={10} />
            {production.vehiclesCompleted} VEHICLES
          </span>
        </div>
      </div>

      {/* ── SVG Factory Map ───────────────────────────────────── */}
      <div className="flex-1 overflow-auto flex flex-col items-center justify-center p-4 min-h-0">
        <svg
          viewBox="0 0 1000 560"
          preserveAspectRatio="xMidYMid meet"
          className="w-full max-w-6xl max-h-full"
          style={{ filter: 'drop-shadow(0 4px 24px rgba(0,0,0,0.5))' }}
        >
          {/* Background */}
          <rect x="0" y="0" width="1000" height="560" rx="8" fill="#0D1117" />

          {/* Grid pattern */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            </pattern>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect x="0" y="0" width="1000" height="560" fill="url(#grid)" />

          {/* ── Zone bands ───────────────────────────────────────── */}
          {(['body', 'paint', 'final'] as const).map((zone, zi) => {
            const zLabel = ZONE_LABELS[zone];
            const zStations = ZONE_STATIONS[zone];
            const bandY = zi === 0 ? 32 : zi === 1 ? 212 : 388;
            const bandH = 174;
            const bandColor = zLabel.color;

            return (
              <g key={zone}>
                {/* Zone background band */}
                <rect
                  x="8" y={bandY} width="984" height={bandH} rx="4"
                  fill={bandColor} fillOpacity="0.04"
                  stroke={bandColor} strokeOpacity="0.15" strokeWidth="1"
                />

                {/* Zone label */}
                <text
                  x="20" y={bandY + 20}
                  fontFamily="monospace" fontSize="10" fontWeight="700"
                  fill={bandColor} fillOpacity="0.8" letterSpacing="2"
                >
                  {zLabel.title}
                </text>
                <text
                  x="20" y={bandY + 32}
                  fontFamily="monospace" fontSize="8"
                  fill={bandColor} fillOpacity="0.5" letterSpacing="1"
                >
                  {zLabel.subtitle}
                </text>

                {/* Conveyor line */}
                <path
                  d={conveyorPath(zi, zStations.length)}
                  fill="none"
                  stroke={bandColor}
                  strokeOpacity="0.25"
                  strokeWidth="2"
                  strokeDasharray="4 6"
                />

                {/* Station tiles */}
                {zStations.map((cfg) => {
                  const st = stationMap.get(cfg.id);
                  const status: StationStatus = st?.status ?? 'offline';
                  const health = st?.health ?? 100;
                  const hasIncident = activeIncidentStations.has(cfg.id);
                  const tx = tileX(cfg.col);
                  const ty = tileY(zi);
                  const fill = statusFill(status);
                  const stroke = statusStroke(status);
                  const healthW = Math.round((TILE_W * health) / 100);

                  return (
                    <g
                      key={cfg.id}
                      onClick={() => handleStationClick(cfg.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      {/* Incident pulse ring */}
                      {hasIncident && (
                        <circle
                          cx={tx + TILE_W / 2}
                          cy={ty + TILE_H / 2}
                          r={TILE_W / 2 + 4}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="1.5"
                          strokeOpacity="0.7"
                        >
                          <animate
                            attributeName="r"
                            values={`${TILE_W / 2 + 2};${TILE_W / 2 + 8};${TILE_W / 2 + 2}`}
                            dur="1.8s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="stroke-opacity"
                            values="0.8;0.1;0.8"
                            dur="1.8s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      )}

                      {/* Station tile */}
                      <rect
                        x={tx} y={ty}
                        width={TILE_W} height={TILE_H}
                        rx="3"
                        fill={fill} fillOpacity="0.25"
                        stroke={stroke} strokeWidth="1.5"
                      />

                      {/* Status dot (center) */}
                      <circle
                        cx={tx + TILE_W / 2}
                        cy={ty + TILE_H / 2 - 3}
                        r="4"
                        fill={fill}
                        filter={status !== 'offline' ? 'url(#glow)' : undefined}
                      />

                      {/* Health bar */}
                      <rect
                        x={tx} y={ty + TILE_H + 2}
                        width={TILE_W} height="2"
                        rx="1"
                        fill="rgba(255,255,255,0.1)"
                      />
                      <rect
                        x={tx} y={ty + TILE_H + 2}
                        width={healthW} height="2"
                        rx="1"
                        fill={healthColor(health)}
                        fillOpacity="0.8"
                      />

                      {/* Station ID label */}
                      <text
                        x={tx + TILE_W / 2}
                        y={ty + TILE_H + 14}
                        textAnchor="middle"
                        fontFamily="monospace"
                        fontSize="7"
                        fontWeight="600"
                        fill="rgba(255,255,255,0.5)"
                        letterSpacing="0.5"
                      >
                        {cfg.id}
                      </text>

                      {/* Hover highlight (invisible click target) */}
                      <rect
                        x={tx - 4} y={ty - 6}
                        width={TILE_W + 8} height={TILE_H + 24}
                        rx="4"
                        fill="transparent"
                        stroke="rgba(255,255,255,0)"
                        className="hover:stroke-white/20"
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Legend */}
          {[
            { label: 'OK',        fill: '#10B981' },
            { label: 'WARNING',   fill: '#F59E0B' },
            { label: 'CRITICAL',  fill: '#EF4444' },
            { label: 'REPAIRING', fill: '#3B82F6' },
            { label: 'OFFLINE',   fill: '#6B7280' },
          ].map((item, i) => (
            <g key={item.label} transform={`translate(${830 + 0}, ${490 + i * 14})`}>
              <circle cx="6" cy="4" r="4" fill={item.fill} fillOpacity="0.9" />
              <text
                x="14" y="8"
                fontFamily="monospace" fontSize="8"
                fill="rgba(255,255,255,0.5)"
                letterSpacing="0.5"
              >
                {item.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* ── Stats bar ─────────────────────────────────────────── */}
      <div className="flex-shrink-0 border-t border-game-border bg-game-panel px-6 py-3">
        <div className="flex items-center justify-around gap-4">
          <StatPill
            label="Vehicles Completed"
            value={production.vehiclesCompleted.toString()}
            color="text-accent-bright"
          />
          <StatPill
            label="First Pass Yield"
            value={`${(production.currentFPY * 100).toFixed(1)}%`}
            color={production.currentFPY >= 0.9 ? 'text-status-ok' : production.currentFPY >= 0.75 ? 'text-status-warning' : 'text-status-critical'}
          />
          <StatPill
            label="Active Incidents"
            value={activeIncidents.length.toString()}
            color={activeIncidents.length === 0 ? 'text-status-ok' : 'text-status-warning'}
          />
          <StatPill
            label="Factory Health"
            value={`${avgHealth}%`}
            color={avgHealth >= 80 ? 'text-status-ok' : avgHealth >= 50 ? 'text-status-warning' : 'text-status-critical'}
          />
          <StatPill
            label="Balance"
            value={formatBalance(economy.balance)}
            color={economy.balance >= 400_000 ? 'text-status-ok' : economy.balance >= 100_000 ? 'text-status-warning' : 'text-status-critical'}
          />
        </div>
      </div>
    </motion.div>
  );
}

// ── StatPill sub-component ─────────────────────────────────────

function StatPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 min-w-[90px]">
      <span className={`text-sm font-display font-bold ${color}`}>{value}</span>
      <span className="text-[9px] font-mono text-text-muted uppercase tracking-wider text-center">{label}</span>
    </div>
  );
}
