// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Sensor Dashboard
// Full monitoring panel with simulated rolling history
// ============================================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, AlertTriangle, Zap } from 'lucide-react';
import { useFactoryStore } from '../../game/state/factoryStore';
import type { SensorReading } from '../../game/types';
import { SensorChart } from './SensorChart';

interface SensorHistory {
  [sensorName: string]: number[];
}

const STATUS_COLOR: Record<string, string> = {
  normal:   'text-status-ok',
  elevated: 'text-status-warning',
  alarm:    'text-status-critical',
};

const STATUS_BG: Record<string, string> = {
  normal:   'bg-status-ok/10 border-status-ok/20',
  elevated: 'bg-status-warning/10 border-status-warning/30',
  alarm:    'bg-status-critical/10 border-status-critical/40',
};

const STATUS_LABEL: Record<string, string> = {
  normal:   'NORMAL',
  elevated: 'ELEVATED',
  alarm:    'ALARM',
};

function capitalize(s: string) {
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function NominalBar({ sensor }: { sensor: SensorReading }) {
  const range = sensor.max - sensor.min;
  if (range <= 0) return null;
  const nomLeft  = ((sensor.nominal_min - sensor.min) / range) * 100;
  const nomWidth = ((sensor.nominal_max - sensor.nominal_min) / range) * 100;
  const valPct   = ((sensor.value - sensor.min) / range) * 100;

  return (
    <div className="relative h-1.5 w-full rounded-full bg-game-bg mt-1.5">
      {/* Nominal range band */}
      <div
        className="absolute h-full rounded-full bg-status-ok/25"
        style={{ left: `${Math.max(0, nomLeft)}%`, width: `${Math.min(100 - nomLeft, nomWidth)}%` }}
      />
      {/* Current value marker */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${
          sensor.status === 'alarm' ? 'bg-status-critical' :
          sensor.status === 'elevated' ? 'bg-status-warning' :
          'bg-status-ok'
        }`}
        style={{ left: `${Math.max(0, Math.min(98, valPct))}%` }}
      />
    </div>
  );
}

export function SensorDashboard({ stationId }: { stationId: string }) {
  const stations = useFactoryStore((s) => s.stations);
  const station = stations.find((st) => st.id === stationId);
  const [history, setHistory] = useState<SensorHistory>({});

  // Simulate rolling sensor history — sample every 2 real seconds
  useEffect(() => {
    if (!station) return;

    // Prime history with current values
    setHistory((prev) => {
      const next: SensorHistory = {};
      for (const s of station.sensors) {
        const existing = prev[s.name] ?? [];
        // Seed with jitter around current value if empty
        if (existing.length === 0) {
          const seed = Array.from({ length: 8 }, () => {
            const jitter = (Math.random() - 0.5) * (s.nominal_max - s.nominal_min) * 0.08;
            return Math.max(s.min, Math.min(s.max, s.value + jitter));
          });
          next[s.name] = seed;
        } else {
          next[s.name] = existing;
        }
      }
      return next;
    });

    const interval = setInterval(() => {
      const freshStation = useFactoryStore.getState().stations.find((st) => st.id === stationId);
      if (!freshStation) return;
      setHistory((prev) => {
        const next: SensorHistory = {};
        for (const s of freshStation.sensors) {
          const buf = prev[s.name] ?? [];
          const updated = [...buf.slice(-19), s.value];
          next[s.name] = updated;
        }
        return next;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [stationId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!station) {
    return (
      <div className="flex items-center justify-center h-32 text-text-muted text-xs font-mono">
        NO STATION DATA
      </div>
    );
  }

  const alarmSensors = station.sensors.filter((s) => s.status === 'alarm');

  return (
    <div className="flex flex-col h-full bg-game-panel overflow-y-auto">
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-game-border bg-game-elevated/60 shrink-0">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-accent-bright" />
          <span className="text-[10px] font-mono tracking-[0.2em] text-text-muted uppercase">
            Sensor Monitoring
          </span>
          <span className="text-[10px] font-mono text-accent-bright font-bold tracking-widest">
            — {stationId}
          </span>
        </div>
        {/* Live indicator */}
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-ok opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-status-ok" />
          </span>
          <span className="text-[9px] font-mono text-status-ok tracking-widest">LIVE</span>
        </div>
      </div>

      {/* Sensor grid */}
      <div className="flex-1 p-3 space-y-2">
        <AnimatePresence>
          {station.sensors.map((sensor, idx) => {
            const vals = history[sensor.name] ?? [];
            return (
              <motion.div
                key={sensor.name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={`rounded-lg border p-3 ${STATUS_BG[sensor.status]}`}
              >
                <div className="flex items-start justify-between mb-1.5">
                  <div>
                    <div className="text-xs font-mono font-semibold text-text-primary leading-tight">
                      {capitalize(sensor.name)}
                    </div>
                    <div className="text-[10px] font-mono text-text-muted mt-0.5">
                      {sensor.nominal_min.toFixed(1)}–{sensor.nominal_max.toFixed(1)} {sensor.unit} nominal
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-sm font-mono font-bold tabular-nums ${STATUS_COLOR[sensor.status]}`}>
                      {sensor.value.toFixed(1)}<span className="text-[9px] ml-0.5 font-normal">{sensor.unit}</span>
                    </span>
                    <span className={`text-[8px] font-mono font-bold tracking-[0.15em] px-1.5 py-0.5 rounded border ${
                      sensor.status === 'alarm'
                        ? 'text-status-critical border-status-critical/40 bg-status-critical/10'
                        : sensor.status === 'elevated'
                        ? 'text-status-warning border-status-warning/40 bg-status-warning/10'
                        : 'text-status-ok border-status-ok/30 bg-status-ok/10'
                    }`}>
                      {STATUS_LABEL[sensor.status]}
                    </span>
                  </div>
                </div>

                {/* Sparkline chart */}
                <div className="my-1.5">
                  <SensorChart
                    values={vals}
                    nominalMin={sensor.nominal_min}
                    nominalMax={sensor.nominal_max}
                    min={sensor.min}
                    max={sensor.max}
                    status={sensor.status}
                    width={220}
                    height={32}
                  />
                </div>

                {/* Nominal range bar */}
                <NominalBar sensor={sensor} />
              </motion.div>
            );
          })}
        </AnimatePresence>

        {station.sensors.length === 0 && (
          <div className="text-center py-8 text-text-muted text-xs font-mono">
            NO SENSORS INSTALLED
          </div>
        )}
      </div>

      {/* Fault signature section */}
      <AnimatePresence>
        {alarmSensors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="shrink-0 mx-3 mb-3 rounded-lg border border-status-critical/40 bg-status-critical/5 overflow-hidden"
          >
            <div className="px-3 py-2 border-b border-status-critical/20 flex items-center gap-2">
              <AlertTriangle size={12} className="text-status-critical" />
              <span className="text-[9px] font-mono tracking-[0.2em] text-status-critical font-bold">
                FAULT SIGNATURE DETECTED
              </span>
              <Zap size={10} className="text-status-critical ml-auto" />
            </div>
            <div className="p-3 space-y-1.5">
              {alarmSensors.map((s) => (
                <div key={s.name} className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-text-secondary">{capitalize(s.name)}</span>
                  <span className="text-[10px] font-mono text-status-critical font-bold tabular-nums">
                    {s.value.toFixed(1)} {s.unit}
                    <span className="text-text-muted font-normal ml-1">
                      (nom {s.nominal_min.toFixed(0)}–{s.nominal_max.toFixed(0)})
                    </span>
                  </span>
                </div>
              ))}
              <div className="mt-2 pt-2 border-t border-status-critical/20 text-[9px] font-mono text-status-critical/70 leading-relaxed">
                {alarmSensors.length} sensor{alarmSensors.length > 1 ? 's' : ''} outside alarm threshold.
                Collect as evidence for diagnosis.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
