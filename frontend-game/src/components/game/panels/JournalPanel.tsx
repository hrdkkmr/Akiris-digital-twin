// ============================================================
// AKIRIS: FACTORY RESCUE — Journal Panel
// ============================================================

import { useState, useMemo } from 'react';
import { Search, Lock } from 'lucide-react';
import { useGameStore } from '../../../game/state/gameStore';
import { JOURNAL_ENTRIES, searchJournal } from '../../../game/config/journal.config';
import type { JournalEntry } from '../../../game/config/journal.config';

// ── Section filter tabs ──────────────────────────────────────

type SectionFilter =
  | 'all'
  | 'overview'
  | 'manuals'
  | 'sensors'
  | 'incidents'
  | 'troubleshooting'
  | 'symptoms'
  | 'repairs'
  | 'glossary';

const SECTION_TABS: { id: SectionFilter; label: string }[] = [
  { id: 'all',              label: 'All' },
  { id: 'overview',         label: 'Overview' },
  { id: 'manuals',          label: 'Manuals' },
  { id: 'sensors',          label: 'Sensors' },
  { id: 'incidents',        label: 'Incidents' },
  { id: 'troubleshooting',  label: 'Troubleshooting' },
  { id: 'symptoms',         label: 'Symptoms' },
  { id: 'repairs',          label: 'Repairs' },
  { id: 'glossary',         label: 'Glossary' },
];

const SECTION_COLORS: Record<string, string> = {
  overview:        'bg-blue-900/60 text-blue-300',
  manuals:         'bg-indigo-900/60 text-indigo-300',
  sensors:         'bg-cyan-900/60 text-cyan-300',
  incidents:       'bg-red-900/60 text-red-300',
  troubleshooting: 'bg-amber-900/60 text-amber-300',
  symptoms:        'bg-orange-900/60 text-orange-300',
  repairs:         'bg-green-900/60 text-green-300',
  glossary:        'bg-slate-700/60 text-slate-300',
};

function SectionBadge({ section }: { section: string }) {
  const cls = SECTION_COLORS[section] ?? 'bg-game-elevated text-text-muted';
  return (
    <span className={`inline-block text-xs font-mono px-1.5 py-0.5 rounded capitalize ${cls}`}>
      {section}
    </span>
  );
}

// ── Entry list item ──────────────────────────────────────────

interface EntryListItemProps {
  entry: JournalEntry;
  isLocked: boolean;
  isSelected: boolean;
  onClick: () => void;
}

function EntryListItem({ entry, isLocked, isSelected, onClick }: EntryListItemProps) {
  if (isLocked) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded opacity-50 cursor-not-allowed select-none">
        <Lock size={12} className="text-text-muted shrink-0" />
        <span className="text-xs text-text-muted font-mono truncate">LOCKED — {entry.title}</span>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 rounded transition-colors flex flex-col gap-1
        ${isSelected
          ? 'bg-accent-bright/20 border border-accent-bright/40'
          : 'hover:bg-game-hover border border-transparent'
        }
      `}
    >
      <span className="text-xs font-mono font-semibold text-text-primary leading-snug line-clamp-2">
        {entry.title}
      </span>
      <div className="flex items-center gap-2">
        <SectionBadge section={entry.section} />
        <span className="text-xs text-text-muted font-body truncate">
          {entry.content.slice(0, 60).replace(/\n/g, ' ')}…
        </span>
      </div>
    </button>
  );
}

// ── Entry detail view ────────────────────────────────────────

interface EntryDetailProps {
  entry: JournalEntry;
  isLocked: boolean;
}

function EntryDetail({ entry, isLocked }: EntryDetailProps) {
  if (isLocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 px-6 py-8 opacity-60">
        <Lock size={32} className="text-text-muted" />
        <p className="text-sm text-text-muted font-mono text-center leading-relaxed">
          <span className="font-bold text-text-secondary">{entry.title}</span>
          <br />
          Complete objectives to unlock this entry.
        </p>
      </div>
    );
  }

  const paragraphs = entry.content.split('\n\n');

  return (
    <div className="p-4 flex flex-col gap-4 overflow-y-auto h-full">
      {/* Title */}
      <div>
        <h3 className="text-base font-display font-bold text-text-primary leading-tight mb-2">
          {entry.title}
        </h3>
        <div className="flex items-center gap-2 flex-wrap">
          <SectionBadge section={entry.section} />
          {entry.tags.slice(0, 6).map((tag) => (
            <span
              key={tag}
              className="text-xs font-mono text-text-muted bg-game-elevated px-1.5 py-0.5 rounded border border-game-border"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Content paragraphs */}
      <div className="flex flex-col gap-3">
        {paragraphs.map((para, i) => (
          <p key={i} className="text-sm text-text-secondary font-body leading-relaxed">
            {para.trim()}
          </p>
        ))}
      </div>

      {/* Related info */}
      {entry.relatedArchetypes && entry.relatedArchetypes.length > 0 && (
        <div className="mt-auto pt-3 border-t border-game-border">
          <span className="text-xs text-text-muted font-mono uppercase tracking-wider">Related Stations: </span>
          <span className="text-xs text-text-secondary font-mono">
            {entry.relatedArchetypes.join(', ')}
          </span>
        </div>
      )}
      {entry.relatedIncidentTypes && entry.relatedIncidentTypes.length > 0 && (
        <div className="pt-1">
          <span className="text-xs text-text-muted font-mono uppercase tracking-wider">Related Incidents: </span>
          <span className="text-xs text-text-secondary font-mono">
            {entry.relatedIncidentTypes.join(', ')}
          </span>
        </div>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────

export function JournalPanel() {
  const unlockedJournalEntries = useGameStore((s) => s.unlockedJournalEntries);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<SectionFilter>('all');

  // Determine if an entry is accessible (always-unlock OR in unlocked list)
  const isEntryAccessible = (entry: JournalEntry): boolean =>
    entry.unlockCondition === 'always' || unlockedJournalEntries.includes(entry.id);

  // Build visible entries list
  const visibleEntries = useMemo<JournalEntry[]>(() => {
    let entries = JOURNAL_ENTRIES;

    // Apply search
    if (searchQuery.trim()) {
      entries = searchJournal(searchQuery, entries);
    }

    // Apply section filter
    if (activeSection !== 'all') {
      entries = entries.filter((e) => e.section === activeSection);
    }

    return entries;
  }, [searchQuery, activeSection]);

  const selectedEntry = selectedId
    ? JOURNAL_ENTRIES.find((e) => e.id === selectedId) ?? null
    : null;

  const selectedLocked = selectedEntry ? !isEntryAccessible(selectedEntry) : false;

  return (
    <div className="flex flex-col h-full bg-game-panel text-text-primary">
      {/* Header */}
      <div className="px-4 py-3 border-b border-game-border shrink-0">
        <h2 className="text-sm font-display font-bold text-accent-bright uppercase tracking-widest">
          Engineering Journal
        </h2>
        <p className="text-xs text-text-muted font-mono mt-0.5">
          {JOURNAL_ENTRIES.filter(isEntryAccessible).length} / {JOURNAL_ENTRIES.length} entries unlocked
        </p>
      </div>

      {/* Search bar */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <div className="flex items-center gap-2 bg-game-elevated border border-game-border rounded-lg px-3 py-2">
          <Search size={13} className="text-text-muted shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries…"
            className="flex-1 bg-transparent text-xs text-text-primary font-mono placeholder-text-muted outline-none"
          />
        </div>
      </div>

      {/* Section tabs */}
      <div className="px-3 pb-2 shrink-0 overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono whitespace-nowrap transition-colors
                ${activeSection === tab.id
                  ? 'bg-accent-bright/20 text-accent-bright border border-accent-bright/50'
                  : 'text-text-muted border border-transparent hover:bg-game-hover hover:text-text-primary'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main split layout */}
      <div className="flex flex-1 min-h-0 border-t border-game-border">
        {/* Entry list — ~40% */}
        <div className="w-2/5 border-r border-game-border flex flex-col overflow-y-auto">
          <div className="flex flex-col gap-0.5 p-2">
            {visibleEntries.length === 0 ? (
              <p className="text-xs text-text-muted font-mono text-center py-8 px-3">No entries found.</p>
            ) : (
              visibleEntries.map((entry) => (
                <EntryListItem
                  key={entry.id}
                  entry={entry}
                  isLocked={!isEntryAccessible(entry)}
                  isSelected={selectedId === entry.id}
                  onClick={() => setSelectedId(entry.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Entry detail — ~60% */}
        <div className="flex-1 overflow-y-auto">
          {selectedEntry ? (
            <EntryDetail entry={selectedEntry} isLocked={selectedLocked} />
          ) : (
            <div className="flex items-center justify-center h-full px-6">
              <p className="text-sm text-text-muted font-mono text-center leading-relaxed">
                Select an entry to read it.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
