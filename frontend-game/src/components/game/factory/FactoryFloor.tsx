import { motion } from 'framer-motion';
import { useFactoryStore } from '../../../game/state/factoryStore';
import { STATION_CONFIGS, ZONE_STATIONS, ZONE_LABELS } from '../../../game/config/stations.config';
import { StationTile } from './StationTile';
import type { StationId } from '../../../game/types';

export function FactoryFloor() {
  const { stations, selectedStationId, selectStation } = useFactoryStore();

  const stationMap = new Map(stations.map((s) => [s.id, s]));

  function handleSelect(id: StationId) {
    selectStation(selectedStationId === id ? null : id);
  }

  return (
    <div className="flex flex-col gap-3 w-full overflow-x-auto pb-2">
      <ZoneRow
        zoneKey="body"
        stationConfigs={ZONE_STATIONS.body}
        stationMap={stationMap}
        selectedId={selectedStationId}
        onSelect={handleSelect}
        compact={false}
      />
      <ZoneConnector label="BODY → PAINT" />
      <ZoneRow
        zoneKey="paint"
        stationConfigs={ZONE_STATIONS.paint}
        stationMap={stationMap}
        selectedId={selectedStationId}
        onSelect={handleSelect}
        compact={false}
      />
      <ZoneConnector label="PAINT → FINAL ASSEMBLY" />
      <ZoneRow
        zoneKey="final"
        stationConfigs={ZONE_STATIONS.final}
        stationMap={stationMap}
        selectedId={selectedStationId}
        onSelect={handleSelect}
        compact={true}
      />
    </div>
  );
}

// ── Zone row ──────────────────────────────────────────────────

interface ZoneRowProps {
  zoneKey: string;
  stationConfigs: typeof STATION_CONFIGS;
  stationMap: Map<string, ReturnType<typeof useFactoryStore.getState>['stations'][0]>;
  selectedId: StationId | null;
  onSelect: (id: StationId) => void;
  compact: boolean;
}

function ZoneRow({ zoneKey, stationConfigs, stationMap, selectedId, onSelect, compact }: ZoneRowProps) {
  const zone = ZONE_LABELS[zoneKey];

  const alertCount = stationConfigs.filter((c) => {
    const st = stationMap.get(c.id);
    return st && (st.status === 'critical' || st.status === 'warning');
  }).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-xl border border-game-border bg-game-panel/40 overflow-hidden"
    >
      {/* Zone header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-game-border">
        <div className="flex items-center gap-3">
          <div
            className="w-1 h-6 rounded-full"
            style={{ backgroundColor: zone.color }}
          />
          <div>
            <div className="text-xs font-display font-bold tracking-wider text-text-primary">
              {zone.title}
            </div>
            <div className="text-[10px] font-mono text-text-muted">{zone.subtitle}</div>
          </div>
        </div>

        {alertCount > 0 && (
          <motion.div
            animate={{ opacity: [1, 0.6, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="flex items-center gap-1.5 px-2 py-1 rounded bg-status-warning/15 border border-status-warning/30"
          >
            <span className="size-1.5 rounded-full bg-status-warning animate-pulse" />
            <span className="text-[10px] font-mono text-status-warning font-semibold">
              {alertCount} ALERT{alertCount !== 1 ? 'S' : ''}
            </span>
          </motion.div>
        )}
      </div>

      {/* Stations row */}
      <div className="relative px-3 py-3">
        {/* Conveyor belt background */}
        <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-2 bg-conveyor animate-conveyor-move rounded-full opacity-60" />

        {/* Stations */}
        <div className="relative flex gap-2 flex-nowrap">
          {stationConfigs.map((cfg) => {
            const stateData = stationMap.get(cfg.id);
            if (!stateData) return null;
            return (
              <StationTile
                key={cfg.id}
                station={stateData}
                config={cfg}
                isSelected={selectedId === cfg.id}
                onSelect={() => onSelect(cfg.id as StationId)}
                compact={compact}
              />
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

// ── Zone connector ────────────────────────────────────────────

function ZoneConnector({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 px-6 py-0.5">
      <div className="flex-1 h-px bg-game-border" />
      <div className="flex items-center gap-2 px-3 py-1 rounded border border-game-border bg-game-panel/30">
        <div className="size-1.5 rounded-full bg-accent/50" />
        <span className="text-[9px] font-mono tracking-widest text-text-muted">{label}</span>
        <div className="size-1.5 rounded-full bg-accent/50" />
      </div>
      <div className="flex-1 h-px bg-game-border" />
    </div>
  );
}
