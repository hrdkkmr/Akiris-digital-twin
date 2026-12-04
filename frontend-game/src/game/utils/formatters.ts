// ============================================================
// AKIRIS: FACTORY RESCUE — Formatting Utilities
// ============================================================

/** Format money with $ prefix, commas, and abbreviated suffix. */
export function formatMoney(amount: number, compact = false): string {
  if (compact) {
    if (Math.abs(amount) >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (Math.abs(amount) >= 1_000)    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(amount)).toLocaleString('en-US')}`;
}

/** Format game minutes as HH:MM */
export function formatGameTime(totalMinutes: number): string {
  const totalMins = Math.floor(totalMinutes);
  const h = Math.floor(totalMins / 60) % 24;
  const m = totalMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Format as day label */
export function formatDay(totalMinutes: number): string {
  return `DAY ${Math.floor(totalMinutes / (24 * 60)) + 1}`;
}

/** Format shift name */
export function formatShift(hour: number): string {
  if (hour >= 6 && hour < 14) return 'DAY SHIFT';
  if (hour >= 14 && hour < 22) return 'EVENING SHIFT';
  return 'NIGHT SHIFT';
}

/** Format percentage */
export function formatPct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

/** Format duration in in-game minutes to human string */
export function formatDurationMins(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)}m`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/** Clamp a value between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Health level to label */
export function healthLabel(health: number): string {
  if (health >= 85) return 'OPTIMAL';
  if (health >= 65) return 'GOOD';
  if (health >= 45) return 'DEGRADED';
  if (health >= 25) return 'POOR';
  return 'CRITICAL';
}

/** Anomaly score to label */
export function anomalyLabel(score: number): string {
  if (score < 0.25) return 'NOMINAL';
  if (score < 0.50) return 'ELEVATED';
  if (score < 0.75) return 'WARNING';
  return 'ALARM';
}

/** Wear level to label */
export function wearLabel(wear: number): string {
  if (wear < 0.3)  return 'LOW';
  if (wear < 0.6)  return 'MODERATE';
  if (wear < 0.85) return 'HIGH';
  return 'CRITICAL';
}

/** Generate a session ID */
export function generateId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
