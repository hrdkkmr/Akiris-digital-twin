// ============================================================
// AKIRIS: FACTORY RESCUE — Upgrade Panel
// ============================================================

import { useState } from 'react';
import { Shield, Zap, Wrench, Battery, Eye, Radio, Brain } from 'lucide-react';
import { useFactoryStore } from '../../../game/state/factoryStore';
import { useEconomyStore } from '../../../game/state/economyStore';
import { useGameStore } from '../../../game/state/gameStore';
import { UpgradeEngine } from '../../../game/engine/UpgradeEngine';
import { STATION_MAP } from '../../../game/config/stations.config';
import { formatMoney } from '../../../game/utils/formatters';
import type { StationId, UpgradeCategory } from '../../../game/types';

// ── Category metadata ────────────────────────────────────────

const UPGRADE_CATEGORIES: UpgradeCategory[] = [
  'reliability',
  'speed',
  'maintenanceEfficiency',
  'energyEfficiency',
  'sensorAccuracy',
  'sensorFrequency',
  'predictiveMaintenance',
];

const CATEGORY_LABELS: Record<UpgradeCategory, string> = {
  reliability:            'Reliability',
  speed:                  'Production Speed',
  maintenanceEfficiency:  'Maintenance Efficiency',
  energyEfficiency:       'Energy Efficiency',
  sensorAccuracy:         'Sensor Accuracy',
  sensorFrequency:        'Sensor Frequency',
  predictiveMaintenance:  'Predictive Maintenance',
};

const CATEGORY_ICONS: Record<UpgradeCategory, React.ReactNode> = {
  reliability:            <Shield size={14} />,
  speed:                  <Zap size={14} />,
  maintenanceEfficiency:  <Wrench size={14} />,
  energyEfficiency:       <Battery size={14} />,
  sensorAccuracy:         <Eye size={14} />,
  sensorFrequency:        <Radio size={14} />,
  predictiveMaintenance:  <Brain size={14} />,
};

// ── Level dots display ───────────────────────────────────────

interface LevelDotsProps {
  current: number;
  max?: number;
}

function LevelDots({ current, max = 3 }: LevelDotsProps) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full ${i < current ? 'bg-accent-bright' : 'bg-game-elevated border border-game-border'}`}
        />
      ))}
    </div>
  );
}

// ── Upgrade card ─────────────────────────────────────────────

interface UpgradeCardProps {
  category: UpgradeCategory;
  stationId: StationId;
  currentLevel: number;
  balance: number;
  onBuy: (category: UpgradeCategory) => void;
  justUpgraded: boolean;
}

function UpgradeCard({ category, stationId, currentLevel, balance, onBuy, justUpgraded }: UpgradeCardProps) {
  const station = useFactoryStore((s) => s.stations.find((st) => st.id === stationId));
  const upgrades = station?.upgrades;

  const nextUpgrade = upgrades ? UpgradeEngine.getNextUpgrade(category, upgrades) : null;
  const isMax = currentLevel >= 3;
  const canAfford = nextUpgrade ? balance >= nextUpgrade.cost : false;

  const prereqMissing = !isMax && !nextUpgrade && currentLevel < 3;
  const disabled = isMax || prereqMissing || !canAfford || !nextUpgrade;

  return (
    <div
      className={`bg-game-elevated border rounded-lg p-3 flex flex-col gap-2 transition-all duration-200
        ${justUpgraded ? 'border-accent-bright shadow-lg shadow-accent-bright/20' : 'border-game-border'}
      `}
    >
      {/* Header row */}
      <div className="flex items-center gap-2">
        <span className="text-accent-bright">{CATEGORY_ICONS[category]}</span>
        <span className="text-xs font-mono font-bold text-text-primary flex-1 truncate">
          {CATEGORY_LABELS[category]}
        </span>
        {justUpgraded && (
          <span className="text-xs font-mono font-bold text-accent-bright animate-pulse">UPGRADED!</span>
        )}
      </div>

      {/* Level dots */}
      <div className="flex items-center gap-2">
        <LevelDots current={currentLevel} />
        <span className="text-xs text-text-muted font-mono">
          {isMax ? 'MAX' : `L${currentLevel} → L${currentLevel + 1}`}
        </span>
      </div>

      {/* Next upgrade info */}
      {!isMax && nextUpgrade && (
        <div className="flex flex-col gap-1">
          <p className="text-xs text-text-secondary font-body leading-relaxed line-clamp-2">
            {nextUpgrade.description}
          </p>
          <p className="text-xs text-status-ok font-mono">{nextUpgrade.stat}</p>
        </div>
      )}

      {isMax && (
        <p className="text-xs text-text-muted font-mono">All upgrades purchased.</p>
      )}

      {prereqMissing && !isMax && (
        <p className="text-xs text-status-warning font-mono">Prerequisite not met.</p>
      )}

      {/* Buy button */}
      {!isMax && (
        <button
          onClick={() => !disabled && onBuy(category)}
          disabled={disabled}
          className={`w-full mt-1 py-1.5 px-2 rounded text-xs font-mono font-bold transition-colors
            ${
              disabled
                ? 'bg-game-bg text-text-muted cursor-not-allowed border border-game-border'
                : 'bg-accent-bright/20 hover:bg-accent-bright/30 text-accent-bright border border-accent-bright/50 cursor-pointer'
            }
          `}
        >
          {nextUpgrade
            ? `BUY — ${formatMoney(nextUpgrade.cost, true)}`
            : prereqMissing
            ? 'LOCKED'
            : '—'}
        </button>
      )}
    </div>
  );
}

// ── Station selector row ─────────────────────────────────────

interface StationSelectorProps {
  selectedId: StationId | null;
  onSelect: (id: StationId) => void;
}

function StationSelector({ selectedId, onSelect }: StationSelectorProps) {
  const stations = useFactoryStore((s) => s.stations);

  return (
    <div className="flex flex-wrap gap-1 p-2 bg-game-bg border-b border-game-border overflow-x-auto">
      {stations.map((st) => {
        const cfg = STATION_MAP.get(st.id);
        return (
          <button
            key={st.id}
            onClick={() => onSelect(st.id)}
            className={`px-2 py-1 rounded text-xs font-mono transition-colors shrink-0
              ${selectedId === st.id
                ? 'bg-accent-bright/30 text-accent-bright border border-accent-bright/60'
                : 'bg-game-elevated text-text-muted border border-game-border hover:bg-game-hover hover:text-text-primary'
              }`}
          >
            {st.id}
            {cfg ? ` · ${cfg.archetype.substring(0, 3).toUpperCase()}` : ''}
          </button>
        );
      })}
    </div>
  );
}

// ── Main component ───────────────────────────────────────────

export function UpgradePanel() {
  const { stations, selectedStationId, selectStation } = useFactoryStore((s) => ({
    stations: s.stations,
    selectedStationId: s.selectedStationId,
    selectStation: s.selectStation,
  }));
  const balance = useEconomyStore((s) => s.economy.balance);
  const gameTime = useGameStore((s) => s.gameTime);
  const deductUpgradeCost = useEconomyStore((s) => s.deductUpgradeCost);
  const applyUpgrade = useFactoryStore((s) => s.applyUpgrade);

  const [justUpgradedMap, setJustUpgradedMap] = useState<Record<string, boolean>>({});

  const handleBuy = (category: UpgradeCategory) => {
    if (!selectedStationId) return;
    const station = stations.find((s) => s.id === selectedStationId);
    if (!station) return;
    const next = UpgradeEngine.getNextUpgrade(category, station.upgrades);
    if (!next) return;
    if (balance < next.cost) return;

    deductUpgradeCost(next.cost, `${CATEGORY_LABELS[category]} L${next.level} — ${selectedStationId}`, gameTime);
    applyUpgrade(selectedStationId, category);

    // Flash upgraded indicator
    const key = `${selectedStationId}_${category}`;
    setJustUpgradedMap((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setJustUpgradedMap((prev) => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const selectedStation = selectedStationId ? stations.find((s) => s.id === selectedStationId) : null;
  const stationConfig = selectedStationId ? STATION_MAP.get(selectedStationId) : null;

  return (
    <div className="flex flex-col h-full bg-game-panel text-text-primary">
      {/* Header */}
      <div className="px-4 py-3 border-b border-game-border shrink-0">
        <h2 className="text-sm font-display font-bold text-accent-bright uppercase tracking-widest">
          Station Upgrades
        </h2>
        <p className="text-xs text-text-muted font-mono mt-0.5">
          Balance: <span className="text-money-positive font-bold">{formatMoney(balance)}</span>
        </p>
      </div>

      {/* Station selector */}
      <div className="shrink-0">
        <StationSelector
          selectedId={selectedStationId}
          onSelect={(id: StationId) => selectStation(id)}
        />
      </div>

      {/* Content */}
      {!selectedStation || !selectedStationId ? (
        <div className="flex-1 flex items-center justify-center px-6">
          <p className="text-sm text-text-muted font-mono text-center leading-relaxed">
            Select a station on the factory floor to view upgrades.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {/* Station header */}
          <div className="mb-3 pb-2 border-b border-game-border">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-display font-bold text-text-primary">
                {stationConfig?.name ?? selectedStationId}
              </span>
              <span className="text-xs text-text-muted font-mono capitalize">
                {stationConfig?.zone} · {stationConfig?.archetype}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs font-mono text-text-muted">
              <span>Health: <span className="text-text-primary">{selectedStation.health.toFixed(0)}%</span></span>
              <span>Wear: <span className="text-text-primary">{(selectedStation.wear * 100).toFixed(0)}%</span></span>
            </div>
          </div>

          {/* Upgrade grid */}
          <div className="grid grid-cols-1 gap-2">
            {UPGRADE_CATEGORIES.map((cat) => (
              <UpgradeCard
                key={cat}
                category={cat}
                stationId={selectedStationId}
                currentLevel={selectedStation.upgrades[cat]}
                balance={balance}
                onBuy={handleBuy}
                justUpgraded={justUpgradedMap[`${selectedStationId}_${cat}`] === true}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
