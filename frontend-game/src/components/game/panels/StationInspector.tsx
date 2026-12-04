import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, ChevronRight, Camera } from 'lucide-react';
import { useFactoryStore } from '../../../game/state/factoryStore';
import { usePersonnelStore, getAvailableTechs } from '../../../game/state/personnelStore';
import { useGameStore } from '../../../game/state/gameStore';
import { useMissionStore } from '../../../game/state/missionStore';
import { STATION_MAP, ARCHETYPE_CONFIGS, STATION_DISPLAY_NAMES } from '../../../game/config/stations.config';
import { RepairEngine } from '../../../game/engine/RepairEngine';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { ProgressBar } from '../../ui/ProgressBar';
import { formatMoney, healthLabel, anomalyLabel, wearLabel } from '../../../game/utils/formatters';
import type { StationStatus } from '../../../game/types';

const STATUS_LABEL: Record<StationStatus, string> = {
  ok:        'OPERATIONAL',
  warning:   'WARNING',
  critical:  'CRITICAL ALERT',
  offline:   'OFFLINE',
  repairing: 'UNDER REPAIR',
};

export function StationInspector() {
  const { selectedStationId, stations, incidents, selectStation, acknowledgeIncident } =
    useFactoryStore();
  const { technicians } = usePersonnelStore();
  const { gameTime, advanceTutorial, tutorialStep, openMinigame, openCamera } = useGameStore();
  const { updateObjective, mission } = useMissionStore();

  const station = stations.find((s) => s.id === selectedStationId);
  const config = selectedStationId ? STATION_MAP.get(selectedStationId) : null;

  if (!station || !config) return null;

  const archCfg = ARCHETYPE_CONFIGS[config.archetype];
  const stationId = station.id;
  const stationHealth = station.health;
  const pendingIncident = incidents.find((i) => i.id === station.pendingIncidentId && !i.resolved);
  const availableTechs = getAvailableTechs(technicians);

  function handleAcknowledge() {
    if (!pendingIncident) return;
    acknowledgeIncident(pendingIncident.id, gameTime);
    // Tutorial step 1 → 2 (after inspecting)
    if (tutorialStep === 1) advanceTutorial();
    // Update mission objective
    const inspectObj = mission?.objectives.find((o) => o.id === 'obj_inspect');
    if (inspectObj && inspectObj.status !== 'completed') {
      updateObjective('obj_inspect', 1);
    }
  }

  function handleAssignTech(techId: string) {
    if (!pendingIncident) return;
    const tech = technicians.find((t) => t.id === techId);
    if (!tech) return;

    const difficulty = RepairEngine.getDifficulty(pendingIncident, stationHealth);
    openMinigame({
      incidentId: pendingIncident.id,
      techId,
      stationId,
      type: pendingIncident.requiredMinigame,
      difficulty,
    });

    if (tutorialStep === 2) advanceTutorial();
    updateObjective('obj_repair', 1);
  }

  return (
    <AnimatePresence>
      <motion.div
        key={selectedStationId}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="h-full flex flex-col bg-game-panel border-l border-game-border overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-game-border">
          <div>
            <div className="text-[10px] font-mono text-text-muted tracking-widest mb-1">
              {config.id} · {STATION_DISPLAY_NAMES[config.archetype]}
            </div>
            <h3 className="text-base font-display font-bold text-text-primary leading-tight">
              {config.name}
            </h3>
            <Badge variant={station.status} className="mt-1.5" pulse={station.status === 'critical'}>
              {STATUS_LABEL[station.status]}
            </Badge>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <button
              onClick={() => openCamera(stationId)}
              className="p-1.5 rounded hover:bg-game-hover text-text-muted hover:text-accent transition-colors"
              title="CCTV Feed"
            >
              <Camera size={16} />
            </button>
            <button
              onClick={() => selectStation(null)}
              className="p-1.5 rounded hover:bg-game-hover text-text-muted hover:text-text-primary transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 p-4 space-y-5">

          {/* ── Active Incident ───────────────────────────── */}
          {pendingIncident && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl border p-3.5 ${
                pendingIncident.severity === 'critical'
                  ? 'border-status-critical/40 bg-status-critical/10'
                  : 'border-status-warning/40 bg-status-warning/10'
              }`}
            >
              <div className="flex items-start gap-2 mb-2">
                <AlertTriangle
                  size={14}
                  className={pendingIncident.severity === 'critical' ? 'text-status-critical mt-0.5' : 'text-status-warning mt-0.5'}
                />
                <div>
                  <div className={`text-xs font-display font-bold tracking-wide ${
                    pendingIncident.severity === 'critical' ? 'text-status-critical' : 'text-status-warning'
                  }`}>
                    {pendingIncident.title}
                  </div>
                  <div className="text-xs text-text-secondary mt-1 leading-relaxed">
                    {pendingIncident.description}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-2 border-t border-current/10">
                <div className="text-[10px] font-mono text-text-muted">
                  Est. repair: <span className="text-text-secondary">{formatMoney(pendingIncident.repairCost)}</span>
                </div>
                {!pendingIncident.acknowledged && (
                  <Button size="sm" variant="secondary" onClick={handleAcknowledge}>
                    Acknowledge
                  </Button>
                )}
              </div>

              {/* Assign tech */}
              {pendingIncident.acknowledged && availableTechs.length > 0 && station.status !== 'repairing' && (
                <div className="mt-3 pt-3 border-t border-current/10">
                  <div className="text-[10px] font-mono text-text-muted tracking-wider mb-2">
                    ASSIGN TECHNICIAN
                  </div>
                  <div className="space-y-1.5">
                    {availableTechs.slice(0, 3).map((tech) => (
                      <button
                        key={tech.id}
                        onClick={() => handleAssignTech(tech.id)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-game-elevated hover:bg-game-hover border border-game-border hover:border-accent/30 transition-all group"
                      >
                        <div className="text-left">
                          <div className="text-xs font-semibold text-text-primary group-hover:text-white">
                            {tech.name}
                          </div>
                          <div className="text-[10px] font-mono text-text-muted capitalize">{tech.type}</div>
                        </div>
                        <ChevronRight size={14} className="text-text-muted group-hover:text-accent" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {station.status === 'repairing' && (
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] font-mono text-text-muted mb-1">
                    <span>REPAIR IN PROGRESS</span>
                    <span>{station.repairProgress}%</span>
                  </div>
                  <ProgressBar value={station.repairProgress} variant="repair" size="sm" animated />
                </div>
              )}
            </motion.div>
          )}

          {/* ── Station metrics ───────────────────────────── */}
          <Section title="STATION HEALTH">
            <MetricRow label="Health" value={`${Math.round(station.health)}% — ${healthLabel(station.health)}`}>
              <ProgressBar value={station.health} variant="health" size="sm" animated />
            </MetricRow>
            <MetricRow label="Tool Wear" value={`${(station.wear * 100).toFixed(0)}% — ${wearLabel(station.wear)}`}>
              <ProgressBar value={station.wear * 100} variant="wear" size="sm" animated />
            </MetricRow>
            <MetricRow label="Anomaly Score" value={anomalyLabel(station.anomalyScore)}>
              <ProgressBar value={station.anomalyScore * 100} customColor={
                station.anomalyScore > 0.75 ? '#EF4444' :
                station.anomalyScore > 0.50 ? '#F59E0B' : '#10B981'
              } size="sm" animated />
            </MetricRow>
          </Section>

          {/* ── Production ───────────────────────────────── */}
          <Section title="PRODUCTION">
            <StatGrid stats={[
              { label: 'Utilization', value: `${(station.utilization * 100).toFixed(0)}%` },
              { label: 'Completed', value: String(station.vehiclesCompleted) },
              { label: 'Cycle Time', value: `${(archCfg.cycle_mu / 60).toFixed(1)}m` },
              { label: 'Capacity', value: String(archCfg.capacity) },
            ]} />
          </Section>

          {/* ── Sensors ─────────────────────────────────── */}
          {station.sensors.length > 0 && (
            <Section title={`SENSORS (${station.sensors.length})`}>
              <div className="space-y-2">
                {station.sensors.map((sensor) => (
                  <div key={sensor.name} className="flex items-center justify-between py-1.5 border-b border-game-border/40 last:border-0">
                    <div>
                      <span className="text-xs font-mono text-text-secondary capitalize">{sensor.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-text-primary tabular-nums">
                        {sensor.value.toFixed(1)} {sensor.unit}
                      </span>
                      <span className={`text-[9px] font-mono font-bold tracking-wider ${
                        sensor.status === 'alarm'    ? 'text-status-critical' :
                        sensor.status === 'elevated' ? 'text-status-warning' :
                        'text-status-ok'
                      }`}>
                        {sensor.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* ── Archetype info ───────────────────────────── */}
          <Section title="STATION TYPE">
            <div className="text-xs font-mono text-text-muted space-y-1.5">
              <div className="flex justify-between">
                <span>Archetype</span>
                <span className="text-text-secondary capitalize">{config.archetype.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span>Zone</span>
                <span className="text-text-secondary capitalize">{config.zone}</span>
              </div>
              <div className="flex justify-between">
                <span>Sensor Profile</span>
                <span className="text-text-secondary uppercase">{archCfg.sensor_profile}</span>
              </div>
              {archCfg.tool && (
                <div className="flex justify-between">
                  <span>Tool</span>
                  <span className="text-text-secondary capitalize">{archCfg.tool.replace('_', ' ')}</span>
                </div>
              )}
              {config.isBottleneck && (
                <div className="mt-2 px-2 py-1.5 rounded bg-status-warning/10 border border-status-warning/30 text-status-warning text-[10px] tracking-wide">
                  ⚠ PRIMARY BOTTLENECK — Single-booth mode (58s cycle)
                </div>
              )}
              {config.isShadowBottleneck && (
                <div className="mt-2 px-2 py-1.5 rounded bg-accent/10 border border-accent/30 text-accent-bright text-[10px] tracking-wide">
                  ◆ Shadow Bottleneck — Faster cycle (38s)
                </div>
              )}
            </div>
          </Section>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Sub-components ────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase mb-2">{title}</div>
      {children}
    </div>
  );
}

function MetricRow({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="mb-2.5">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-text-muted font-mono">{label}</span>
        <span className="text-text-secondary font-mono">{value}</span>
      </div>
      {children}
    </div>
  );
}

function StatGrid({ stats }: { stats: Array<{ label: string; value: string }> }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {stats.map((s) => (
        <div key={s.label} className="bg-game-bg/40 rounded-lg px-2.5 py-2">
          <div className="text-sm font-mono font-bold text-text-primary">{s.value}</div>
          <div className="text-[9px] font-mono text-text-muted mt-0.5">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
