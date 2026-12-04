// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Engineering Journal
// Full-screen overlay. Technical paper / Boeing-maintenance-
// manual aesthetic. Light background, dark ink, monospace specs.
// ============================================================

import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Lock, X, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '../../game/state/gameStore';
import { useFactoryStore } from '../../game/state/factoryStore';
import { JOURNAL_ENTRIES, searchJournal } from '../../game/config/journal.config';
import type { JournalEntry } from '../../game/config/journal.config';

// ── Design tokens (paper / ink palette) ──────────────────────
// These are inline styles so they don't depend on game-bg Tailwind vars.

const PAPER  = '#F8F7F4';
const INK    = '#1a1a1a';
const INK2   = '#2d2d2d';
const BLUE   = '#1E3A5F';
const BLUE2  = '#2B527A';
const RULE   = '#D1CCBF';
const MUTED  = '#6B6B6B';
const BADGE  = '#D4A818'; // amber for warning badges
const RED    = '#B91C1C';
const GREEN  = '#166534';
const LIGHT  = '#EEF2F7'; // section hover / selected bg

// ── Section definitions ───────────────────────────────────────

type JournalSection =
  | 'overview'
  | 'manuals'
  | 'sensors'
  | 'faults'
  | 'repairs'
  | 'history';

interface SectionDef {
  id: JournalSection;
  label: string;
  subtitle: string;
  entryFilter: (e: JournalEntry) => boolean;
}

const SECTIONS: SectionDef[] = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    subtitle: 'Factory summary & economy',
    entryFilter: (e) => e.section === 'overview',
  },
  {
    id: 'manuals',
    label: 'STATION MANUALS',
    subtitle: 'Per-archetype operation guides',
    entryFilter: (e) => e.section === 'manuals',
  },
  {
    id: 'sensors',
    label: 'SENSOR SPECIFICATIONS',
    subtitle: 'Normal ranges & alert thresholds',
    entryFilter: (e) => e.section === 'sensors',
  },
  {
    id: 'faults',
    label: 'FAULT PATTERNS',
    subtitle: 'Incident types & diagnostics',
    entryFilter: (e) => e.section === 'incidents' || e.section === 'troubleshooting' || e.section === 'symptoms',
  },
  {
    id: 'repairs',
    label: 'REPAIR PROCEDURES',
    subtitle: 'Maintenance & upgrade guides',
    entryFilter: (e) => e.section === 'repairs' || e.section === 'troubleshooting' || e.section === 'glossary',
  },
  {
    id: 'history',
    label: 'INCIDENT HISTORY',
    subtitle: 'Resolved incidents this shift',
    entryFilter: () => false, // special: live data
  },
];

// ── Sensor reference table ────────────────────────────────────

interface SensorRow {
  sensor: string;
  unit: string;
  normalMin: string;
  normalMax: string;
  warnThreshold: string;
  alarmThreshold: string;
  stationsApplied: string;
}

const SENSOR_TABLE: SensorRow[] = [
  { sensor: 'Temperature',     unit: '°C',  normalMin: '18',   normalMax: '25',   warnThreshold: '28',  alarmThreshold: '32',  stationsApplied: 'All Paint Zone, Curing Ovens (S16–S22), Pretreatment (S13–S15)' },
  { sensor: 'Vibration',       unit: 'g',   normalMin: '0.0',  normalMax: '1.2',  warnThreshold: '2.0', alarmThreshold: '3.0', stationsApplied: 'Body Shop, Final Assembly (S01–S12, S25–S42)' },
  { sensor: 'Torque',          unit: 'Nm',  normalMin: '45',   normalMax: '55',   warnThreshold: '60',  alarmThreshold: '70',  stationsApplied: 'Welding, Fastening, Torque stations (S01–S08, S25–S29)' },
  { sensor: 'Motor Current',   unit: 'A',   normalMin: '8',    normalMax: '14',   warnThreshold: '16',  alarmThreshold: '20',  stationsApplied: 'Body Shop, Final Assembly (full sensor profile)' },
  { sensor: 'pH (Bath)',       unit: 'pH',  normalMin: '3.2',  normalMax: '4.5',  warnThreshold: '3.0', alarmThreshold: '2.8', stationsApplied: 'Pretreatment baths (S13–S15)' },
  { sensor: 'Pressure',        unit: 'bar', normalMin: '2.0',  normalMax: '3.5',  warnThreshold: '4.0', alarmThreshold: '5.0', stationsApplied: 'Fluid Fill stations (S34–S35)' },
  { sensor: 'Anomaly Score',   unit: '0–1', normalMin: '0.0',  normalMax: '0.3',  warnThreshold: '0.5', alarmThreshold: '0.75', stationsApplied: 'All stations (computed from above sensors)' },
];

// ── Helpers ───────────────────────────────────────────────────

function isEntryAccessible(entry: JournalEntry, unlocked: string[]): boolean {
  return entry.unlockCondition === 'always' || unlocked.includes(entry.id);
}

// ── Sub-components ────────────────────────────────────────────

function ClassifiedBadge() {
  return (
    <span
      className="inline-block text-[9px] font-mono tracking-widest px-2 py-0.5 rounded border"
      style={{ color: BADGE, borderColor: BADGE, background: `${BADGE}18` }}
    >
      CLASSIFIED
    </span>
  );
}

interface EntryRowProps {
  entry: JournalEntry;
  locked: boolean;
  selected: boolean;
  onClick: () => void;
}

function EntryRow({ entry, locked, selected, onClick }: EntryRowProps) {
  if (locked) {
    return (
      <div
        className="flex items-center gap-2 px-3 py-2.5 cursor-not-allowed select-none"
        style={{ opacity: 0.5 }}
      >
        <Lock size={11} style={{ color: MUTED, flexShrink: 0 }} />
        <span
          className="text-xs font-mono truncate"
          style={{ color: MUTED }}
        >
          {entry.title}
        </span>
        <ClassifiedBadge />
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3 py-2.5 flex items-start gap-2 transition-colors rounded-sm"
      style={{
        background: selected ? LIGHT : 'transparent',
        borderLeft: selected ? `3px solid ${BLUE}` : '3px solid transparent',
      }}
    >
      <ChevronRight
        size={11}
        style={{
          color: selected ? BLUE : 'transparent',
          flexShrink: 0,
          marginTop: '2px',
          transition: 'color 0.15s',
        }}
      />
      <div className="flex-1 min-w-0">
        <div
          className="text-xs font-mono font-semibold leading-snug line-clamp-2"
          style={{ color: selected ? BLUE : INK }}
        >
          {entry.title}
        </div>
        <div
          className="text-[10px] font-mono mt-0.5 truncate"
          style={{ color: MUTED }}
        >
          {entry.content.slice(0, 55).replace(/\n/g, ' ')}…
        </div>
      </div>
    </button>
  );
}

// ── Entry detail renderer ─────────────────────────────────────

interface EntryDetailProps {
  entry: JournalEntry;
  locked: boolean;
}

function EntryDetail({ entry, locked }: EntryDetailProps) {
  if (locked) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full gap-4 px-8 py-12"
        style={{ color: MUTED }}
      >
        <Lock size={40} style={{ opacity: 0.3 }} />
        <div className="text-center">
          <div className="text-sm font-mono font-bold mb-2" style={{ color: INK }}>
            {entry.title}
          </div>
          <ClassifiedBadge />
          <p className="text-xs font-mono mt-3" style={{ color: MUTED }}>
            Complete objectives to unlock this entry.
          </p>
        </div>
      </div>
    );
  }

  const paragraphs = entry.content.split('\n\n').filter(Boolean);

  return (
    <div className="p-8 overflow-y-auto h-full" style={{ color: INK }}>
      {/* Doc header */}
      <div className="mb-6">
        <div
          className="text-[9px] font-mono tracking-widest uppercase mb-1"
          style={{ color: MUTED }}
        >
          AURORA MOTORS — LINE A — TECHNICAL REFERENCE
        </div>
        <h2
          className="text-xl font-mono font-bold leading-tight mb-3"
          style={{ color: BLUE }}
        >
          {entry.title}
        </h2>
        <hr style={{ borderColor: RULE }} />

        {/* Tags */}
        {entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {entry.tags.slice(0, 8).map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-mono px-1.5 py-0.5 rounded"
                style={{ color: BLUE2, background: `${BLUE}10`, border: `1px solid ${BLUE}30` }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Content paragraphs */}
      <div className="space-y-4">
        {paragraphs.map((para, i) => (
          <p
            key={i}
            className="text-[13px] font-body leading-relaxed"
            style={{ color: INK2 }}
          >
            {para.trim()}
          </p>
        ))}
      </div>

      {/* Footer metadata */}
      <div className="mt-8 pt-4 space-y-1" style={{ borderTop: `1px solid ${RULE}` }}>
        {entry.relatedArchetypes && entry.relatedArchetypes.length > 0 && (
          <div className="flex items-start gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider w-32 flex-shrink-0" style={{ color: MUTED }}>
              Applies to:
            </span>
            <span className="text-[10px] font-mono" style={{ color: INK }}>
              {entry.relatedArchetypes.join(', ')}
            </span>
          </div>
        )}
        {entry.relatedIncidentTypes && entry.relatedIncidentTypes.length > 0 && (
          <div className="flex items-start gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider w-32 flex-shrink-0" style={{ color: MUTED }}>
              Incident types:
            </span>
            <span className="text-[10px] font-mono" style={{ color: RED }}>
              {entry.relatedIncidentTypes.join(', ')}
            </span>
          </div>
        )}
        <div className="flex items-start gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider w-32 flex-shrink-0" style={{ color: MUTED }}>
            Classification:
          </span>
          <span className="text-[10px] font-mono" style={{ color: entry.unlockCondition === 'always' ? GREEN : BADGE }}>
            {entry.unlockCondition === 'always' ? 'OPEN ACCESS' : 'RESTRICTED — INCIDENT UNLOCK'}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Sensor Specifications view ────────────────────────────────

function SensorSpecsView() {
  return (
    <div className="p-8 overflow-y-auto h-full" style={{ color: INK }}>
      <div className="mb-6">
        <div
          className="text-[9px] font-mono tracking-widest uppercase mb-1"
          style={{ color: MUTED }}
        >
          AURORA MOTORS — LINE A — TECHNICAL REFERENCE
        </div>
        <h2
          className="text-xl font-mono font-bold leading-tight mb-3"
          style={{ color: BLUE }}
        >
          Sensor Specification Table
        </h2>
        <hr style={{ borderColor: RULE }} />
        <p
          className="text-[13px] font-body mt-4 leading-relaxed"
          style={{ color: INK2 }}
        >
          All sensor readings are sampled at the configured station frequency (default 1 Hz, upgradeable).
          Alert thresholds are fixed; individual station baselines may differ from line averages.
          Values shown are Line A nominal ranges under standard operating conditions (20°C ambient, dry season).
        </p>
      </div>

      {/* Sensor table */}
      <div className="overflow-x-auto">
        <table
          className="w-full text-[11px] font-mono border-collapse"
          style={{ borderColor: RULE }}
        >
          <thead>
            <tr style={{ background: BLUE, color: '#fff' }}>
              <th className="text-left px-3 py-2.5 font-bold">SENSOR</th>
              <th className="text-left px-3 py-2.5 font-bold">UNIT</th>
              <th className="text-right px-3 py-2.5 font-bold">NORMAL MIN</th>
              <th className="text-right px-3 py-2.5 font-bold">NORMAL MAX</th>
              <th className="text-right px-3 py-2.5 font-bold" style={{ color: '#FCD34D' }}>WARN</th>
              <th className="text-right px-3 py-2.5 font-bold" style={{ color: '#FCA5A5' }}>ALARM</th>
              <th className="text-left px-3 py-2.5 font-bold">STATIONS</th>
            </tr>
          </thead>
          <tbody>
            {SENSOR_TABLE.map((row, i) => (
              <tr
                key={row.sensor}
                style={{ background: i % 2 === 0 ? PAPER : '#F0EDE8' }}
              >
                <td className="px-3 py-2 font-bold" style={{ color: BLUE2 }}>{row.sensor}</td>
                <td className="px-3 py-2" style={{ color: MUTED }}>{row.unit}</td>
                <td className="px-3 py-2 text-right" style={{ color: GREEN }}>{row.normalMin}</td>
                <td className="px-3 py-2 text-right" style={{ color: GREEN }}>{row.normalMax}</td>
                <td className="px-3 py-2 text-right font-bold" style={{ color: '#B45309' }}>{row.warnThreshold}</td>
                <td className="px-3 py-2 text-right font-bold" style={{ color: RED }}>{row.alarmThreshold}</td>
                <td className="px-3 py-2 text-[10px]" style={{ color: MUTED }}>{row.stationsApplied}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 p-4 rounded" style={{ background: `${BLUE}0A`, border: `1px solid ${BLUE}20` }}>
        <div className="text-[11px] font-mono font-bold mb-1" style={{ color: BLUE }}>NOTE — ANOMALY SCORE</div>
        <p className="text-[11px] font-mono" style={{ color: INK2 }}>
          The Anomaly Score (0–1) is a composite metric computed from all sensor channels weighted by their
          deviation from baseline. A score above 0.5 triggers a WARNING state; above 0.75 triggers CRITICAL.
          It resets to 0 after a successful repair and gradually climbs as station health degrades.
          Sensor Accuracy upgrades reduce false-positive anomaly events.
        </p>
      </div>
    </div>
  );
}

// ── Incident history view ─────────────────────────────────────

function IncidentHistoryView() {
  const incidents = useFactoryStore((s) => s.incidents);
  const resolved = incidents.filter((i) => i.resolved);

  if (resolved.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full gap-3 px-8"
        style={{ color: MUTED }}
      >
        <CheckCircle2 size={40} style={{ opacity: 0.25 }} />
        <div className="text-center">
          <div className="text-sm font-mono font-bold mb-1" style={{ color: INK }}>
            No Resolved Incidents
          </div>
          <p className="text-xs font-mono" style={{ color: MUTED }}>
            Resolved incidents will appear here as they are completed this shift.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 overflow-y-auto h-full" style={{ color: INK }}>
      <div className="mb-6">
        <div
          className="text-[9px] font-mono tracking-widest uppercase mb-1"
          style={{ color: MUTED }}
        >
          AURORA MOTORS — LINE A — SHIFT LOG
        </div>
        <h2
          className="text-xl font-mono font-bold leading-tight mb-3"
          style={{ color: BLUE }}
        >
          Incident History
        </h2>
        <hr style={{ borderColor: RULE }} />
        <p
          className="text-[11px] font-mono mt-3"
          style={{ color: MUTED }}
        >
          {resolved.length} incident{resolved.length !== 1 ? 's' : ''} resolved this shift.
        </p>
      </div>

      <div className="space-y-3">
        {resolved.map((incident) => (
          <div
            key={incident.id}
            className="p-4 rounded"
            style={{
              background: '#F0EDE8',
              border: `1px solid ${RULE}`,
            }}
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div>
                <div className="text-[11px] font-mono font-bold" style={{ color: INK }}>
                  {incident.title}
                </div>
                <div className="text-[10px] font-mono" style={{ color: MUTED }}>
                  Station {incident.stationId}
                </div>
              </div>
              <div
                className="text-[9px] font-mono px-2 py-0.5 rounded flex items-center gap-1"
                style={{ background: `${GREEN}1A`, color: GREEN, border: `1px solid ${GREEN}40` }}
              >
                <CheckCircle2 size={9} />
                RESOLVED
              </div>
            </div>
            <p
              className="text-[11px] font-mono leading-relaxed"
              style={{ color: INK2 }}
            >
              {incident.description}
            </p>
            <div className="mt-2 flex items-center gap-4">
              <span className="text-[10px] font-mono" style={{ color: MUTED }}>
                Severity:{' '}
                <span style={{ color: incident.severity === 'critical' ? RED : '#B45309', fontWeight: 700 }}>
                  {incident.severity.toUpperCase()}
                </span>
              </span>
              {incident.type && (
                <span className="text-[10px] font-mono" style={{ color: MUTED }}>
                  Type: <span style={{ color: INK }}>{incident.type}</span>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────

function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center h-full gap-3 px-8"
      style={{ color: MUTED }}
    >
      <AlertCircle size={36} style={{ opacity: 0.25 }} />
      <p className="text-sm font-mono text-center" style={{ color: MUTED }}>
        {message}
      </p>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────

export function EngineeringJournal() {
  const { journalOpen, closeJournal, unlockedJournalEntries } = useGameStore((s) => ({
    journalOpen: s.journalOpen,
    closeJournal: s.closeJournal,
    unlockedJournalEntries: s.unlockedJournalEntries,
  }));

  const [activeSection, setActiveSection] = useState<JournalSection>('overview');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSectionChange = useCallback((id: JournalSection) => {
    setActiveSection(id);
    setSelectedEntryId(null);
    setSearchQuery('');
  }, []);

  // Entries for the current section
  const sectionDef = SECTIONS.find((s) => s.id === activeSection)!;

  const filteredEntries = useMemo<JournalEntry[]>(() => {
    let entries = JOURNAL_ENTRIES.filter(sectionDef.entryFilter);
    if (searchQuery.trim()) {
      entries = searchJournal(searchQuery, entries);
    }
    return entries;
  }, [activeSection, searchQuery, sectionDef]);

  const selectedEntry = selectedEntryId
    ? JOURNAL_ENTRIES.find((e) => e.id === selectedEntryId) ?? null
    : null;

  const selectedLocked = selectedEntry
    ? !isEntryAccessible(selectedEntry, unlockedJournalEntries)
    : false;

  if (!journalOpen) return null;

  const isSpecialSection = activeSection === 'sensors' || activeSection === 'history';

  return (
    <AnimatePresence>
      {journalOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="journal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60"
            onClick={closeJournal}
          />

          {/* Journal panel */}
          <motion.div
            key="journal-panel"
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 60 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed inset-y-0 right-0 z-50 flex flex-col"
            style={{
              width: 'min(960px, 90vw)',
              background: PAPER,
              boxShadow: '-8px 0 40px rgba(0,0,0,0.5)',
              fontFamily: 'inherit',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Top bar ─────────────────────────────────────── */}
            <div
              className="flex items-center justify-between px-6 py-4 flex-shrink-0"
              style={{
                background: BLUE,
                color: '#fff',
                borderBottom: `2px solid ${BLUE2}`,
              }}
            >
              <div className="flex items-center gap-4">
                <button
                  onClick={closeJournal}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-mono font-bold transition-colors hover:bg-white/10"
                  style={{ color: '#fff' }}
                  title="Close journal"
                >
                  <X size={14} />
                  Close
                </button>
                <div
                  className="text-xs font-mono tracking-widest uppercase opacity-60 select-none"
                  style={{ color: '#CBD5E1' }}
                >
                  |
                </div>
                <div>
                  <div
                    className="text-sm font-mono font-bold tracking-wider uppercase"
                    style={{ color: '#fff', letterSpacing: '0.12em' }}
                  >
                    Engineering Journal
                  </div>
                  <div
                    className="text-[10px] font-mono opacity-70 tracking-widest uppercase"
                    style={{ color: '#94A3B8' }}
                  >
                    Aurora Motors — Line A — Rev. 4
                  </div>
                </div>
              </div>

              {/* Search input */}
              {!isSpecialSection && (
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded"
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    minWidth: '220px',
                  }}
                >
                  <Search size={13} style={{ color: 'rgba(255,255,255,0.6)', flexShrink: 0 }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search entries..."
                    className="bg-transparent text-xs font-mono text-white placeholder-white/40 outline-none w-full"
                  />
                </div>
              )}
            </div>

            {/* ── Body ─────────────────────────────────────────── */}
            <div className="flex flex-1 min-h-0">

              {/* ── Left sidebar: sections ──────────────────────── */}
              <div
                className="flex-shrink-0 flex flex-col py-4"
                style={{
                  width: '196px',
                  background: '#EFECE6',
                  borderRight: `1px solid ${RULE}`,
                }}
              >
                <div
                  className="px-4 pb-3 mb-2 text-[9px] font-mono tracking-widest uppercase"
                  style={{ color: MUTED, borderBottom: `1px solid ${RULE}` }}
                >
                  Sections
                </div>
                {SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    onClick={() => handleSectionChange(sec.id)}
                    className="text-left px-4 py-3 transition-colors flex flex-col gap-0.5"
                    style={{
                      background: activeSection === sec.id ? LIGHT : 'transparent',
                      borderLeft: activeSection === sec.id ? `3px solid ${BLUE}` : '3px solid transparent',
                    }}
                  >
                    <div
                      className="text-[11px] font-mono font-bold tracking-wide leading-snug"
                      style={{ color: activeSection === sec.id ? BLUE : INK }}
                    >
                      {sec.label}
                    </div>
                    <div
                      className="text-[9px] font-mono leading-snug"
                      style={{ color: MUTED }}
                    >
                      {sec.subtitle}
                    </div>
                  </button>
                ))}

                {/* Divider */}
                <div
                  className="mx-4 my-3"
                  style={{ borderTop: `1px solid ${RULE}` }}
                />

                {/* Entry count */}
                <div
                  className="px-4 text-[9px] font-mono"
                  style={{ color: MUTED }}
                >
                  {JOURNAL_ENTRIES.filter((e) => isEntryAccessible(e, unlockedJournalEntries)).length}
                  {' / '}
                  {JOURNAL_ENTRIES.length}
                  {' entries unlocked'}
                </div>
              </div>

              {/* ── Right: entry list + detail ───────────────────── */}
              {isSpecialSection ? (
                /* Full-width special views */
                <div className="flex-1 overflow-hidden">
                  {activeSection === 'sensors' && <SensorSpecsView />}
                  {activeSection === 'history' && <IncidentHistoryView />}
                </div>
              ) : (
                <>
                  {/* Entry list */}
                  <div
                    className="flex-shrink-0 overflow-y-auto py-2"
                    style={{
                      width: '220px',
                      borderRight: `1px solid ${RULE}`,
                    }}
                  >
                    {filteredEntries.length === 0 ? (
                      <div className="px-4 py-6 text-center">
                        <p
                          className="text-[11px] font-mono"
                          style={{ color: MUTED }}
                        >
                          {searchQuery ? 'No entries match your search.' : 'No entries in this section.'}
                        </p>
                      </div>
                    ) : (
                      filteredEntries.map((entry) => {
                        const locked = !isEntryAccessible(entry, unlockedJournalEntries);
                        return (
                          <EntryRow
                            key={entry.id}
                            entry={entry}
                            locked={locked}
                            selected={selectedEntryId === entry.id}
                            onClick={() => !locked && setSelectedEntryId(entry.id)}
                          />
                        );
                      })
                    )}
                  </div>

                  {/* Entry detail */}
                  <div className="flex-1 overflow-hidden">
                    {selectedEntry ? (
                      <EntryDetail entry={selectedEntry} locked={selectedLocked} />
                    ) : (
                      <EmptyState
                        message={
                          filteredEntries.length > 0
                            ? 'Select an entry from the list to read it.'
                            : 'No entries available in this section.'
                        }
                      />
                    )}
                  </div>
                </>
              )}
            </div>

            {/* ── Footer ───────────────────────────────────────── */}
            <div
              className="flex items-center justify-between px-6 py-2 flex-shrink-0 text-[9px] font-mono"
              style={{
                background: '#EFECE6',
                borderTop: `1px solid ${RULE}`,
                color: MUTED,
              }}
            >
              <span>AKIRIS INDUSTRIAL CONTROL — TECHNICAL REFERENCE — PROPRIETARY</span>
              <span>REV 4 · LINE A · {new Date().getFullYear()}</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
