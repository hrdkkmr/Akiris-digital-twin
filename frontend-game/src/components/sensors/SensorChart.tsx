// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Sensor Sparkline Chart
// ============================================================

interface SensorChartProps {
  values: number[];
  nominalMin: number;
  nominalMax: number;
  min: number;
  max: number;
  status: 'normal' | 'elevated' | 'alarm';
  width?: number;
  height?: number;
}

const STATUS_COLOR: Record<string, string> = {
  normal:   '#10B981',
  elevated: '#F59E0B',
  alarm:    '#EF4444',
};

function scaleY(val: number, min: number, max: number, h: number): number {
  if (max === min) return h / 2;
  return h - ((val - min) / (max - min)) * h;
}

export function SensorChart({
  values,
  nominalMin,
  nominalMax,
  min,
  max,
  status,
  width = 100,
  height = 32,
}: SensorChartProps) {
  const color = STATUS_COLOR[status];
  const pad = 1;
  const W = width - pad * 2;
  const H = height - pad * 2;

  const rangeMin = Math.min(min, nominalMin);
  const rangeMax = Math.max(max, nominalMax);

  if (values.length === 0) {
    return <svg width={width} height={height} className="opacity-30" />;
  }

  const pts = values.map((v, i) => {
    const x = pad + (i / Math.max(values.length - 1, 1)) * W;
    const y = pad + scaleY(v, rangeMin, rangeMax, H);
    return [x, y] as [number, number];
  });

  const polylinePoints = pts.map(([x, y]) => `${x},${y}`).join(' ');

  // Area path: go along data, then close at bottom
  const first = pts[0];
  const last  = pts[pts.length - 1];
  const areaPath = [
    `M ${first[0]},${pad + H}`,
    `L ${first[0]},${first[1]}`,
    ...pts.slice(1).map(([x, y]) => `L ${x},${y}`),
    `L ${last[0]},${pad + H}`,
    'Z',
  ].join(' ');

  const nomMinY = pad + scaleY(nominalMin, rangeMin, rangeMax, H);
  const nomMaxY = pad + scaleY(nominalMax, rangeMin, rangeMax, H);

  const latestX = pts[pts.length - 1][0];
  const latestY = pts[pts.length - 1][1];

  return (
    <svg width={width} height={height} className="overflow-visible">
      {/* Filled area */}
      <path d={areaPath} fill={color} fillOpacity={0.12} />

      {/* Nominal range reference lines */}
      <line
        x1={pad} y1={nomMaxY} x2={pad + W} y2={nomMaxY}
        stroke={color} strokeOpacity={0.35} strokeWidth={0.75}
        strokeDasharray="3,2"
      />
      <line
        x1={pad} y1={nomMinY} x2={pad + W} y2={nomMinY}
        stroke={color} strokeOpacity={0.35} strokeWidth={0.75}
        strokeDasharray="3,2"
      />

      {/* Data line */}
      <polyline
        points={polylinePoints}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Animated pulse dot at latest reading */}
      <circle cx={latestX} cy={latestY} r={3.5} fill={color} opacity={0.25}>
        <animate attributeName="r" values="3.5;6;3.5" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.25;0;0.25" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={latestX} cy={latestY} r={2.5} fill={color} />
    </svg>
  );
}
