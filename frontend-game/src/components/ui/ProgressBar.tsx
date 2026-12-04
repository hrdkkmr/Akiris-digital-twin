interface ProgressBarProps {
  value: number;      // 0–100
  max?: number;
  variant?: 'health' | 'wear' | 'repair' | 'production' | 'custom';
  customColor?: string;
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
  className?: string;
}

function getBarColor(variant: string, value: number): string {
  if (variant === 'health') {
    if (value > 70) return 'bg-status-ok';
    if (value > 40) return 'bg-status-warning';
    return 'bg-status-critical';
  }
  if (variant === 'wear') {
    if (value < 40) return 'bg-status-ok';
    if (value < 75) return 'bg-status-warning';
    return 'bg-status-critical';
  }
  if (variant === 'repair') return 'bg-status-repair';
  if (variant === 'production') return 'bg-accent';
  return 'bg-accent';
}

const HEIGHTS: Record<string, string> = {
  xs: 'h-1',
  sm: 'h-1.5',
  md: 'h-2.5',
};

export function ProgressBar({
  value,
  max = 100,
  variant = 'custom',
  customColor,
  size = 'sm',
  showLabel = false,
  label,
  animated = false,
  className = '',
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const barColor = customColor ?? getBarColor(variant, pct);
  const animClass = animated ? 'transition-[width] duration-500 ease-out' : '';

  return (
    <div className={className}>
      {(showLabel || label) && (
        <div className="flex justify-between mb-1">
          <span className="text-xs text-text-muted font-mono">{label}</span>
          <span className="text-xs text-text-secondary font-mono">{Math.round(pct)}%</span>
        </div>
      )}
      <div className={`w-full ${HEIGHTS[size]} rounded-full bg-game-bg/60 overflow-hidden`}>
        <div
          className={`${HEIGHTS[size]} rounded-full ${barColor} ${animClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
