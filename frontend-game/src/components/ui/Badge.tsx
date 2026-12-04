import type { ReactNode } from 'react';
import type { StationStatus } from '../../game/types';

interface BadgeProps {
  children: ReactNode;
  variant?: StationStatus | 'info' | 'neutral';
  size?: 'sm' | 'md';
  pulse?: boolean;
  className?: string;
}

const STYLES: Record<string, string> = {
  ok:       'bg-status-ok/15 text-status-ok border-status-ok/30',
  warning:  'bg-status-warning/15 text-status-warning border-status-warning/30',
  critical: 'bg-status-critical/15 text-status-critical border-status-critical/30',
  offline:  'bg-status-offline/15 text-status-offline border-status-offline/30',
  repairing:'bg-status-repair/15 text-status-repair border-status-repair/30',
  info:     'bg-accent/15 text-accent-bright border-accent/30',
  neutral:  'bg-game-elevated text-text-secondary border-game-border',
};

const DOT_STYLES: Record<string, string> = {
  ok:       'bg-status-ok',
  warning:  'bg-status-warning',
  critical: 'bg-status-critical',
  offline:  'bg-status-offline',
  repairing:'bg-status-repair',
  info:     'bg-accent-bright',
  neutral:  'bg-text-muted',
};

export function Badge({
  children,
  variant = 'neutral',
  size = 'sm',
  pulse = false,
  className = '',
}: BadgeProps) {
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-semibold uppercase tracking-widest rounded border ${STYLES[variant]} ${sizeClass} ${className}`}
    >
      <span className={`size-1.5 rounded-full ${DOT_STYLES[variant]} ${pulse ? 'animate-pulse' : ''}`} />
      {children}
    </span>
  );
}
