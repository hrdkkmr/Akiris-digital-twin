# AKIRIS — Supervisor Room Design
*Reference: docs/Screenshot 2026-12-04 175726.png*

---

## Overview

The Supervisor Room is a **brand-new screen** in AKIRIS that provides a physical, immersive control-centre environment from which the player monitors the entire 42-station manufacturing facility.

It is accessible from the main Control Room via a "SUPERVISOR ROOM" button in the view tab bar.

---

## Design Reference

The primary reference is `Screenshot 175726.png` — a flat isometric 2D illustration of an industrial control room showing:
- Isometric perspective (45° rotation, ~30° elevation)
- Blue-grey walls
- Checkerboard floor
- 6–8 operators at monitoring desks in blue uniforms + yellow hard hats
- Large monitoring wall at the back with instrument gauges and screens
- U-shaped central operations console
- Supervisor figure standing at the main desk

---

## Implementation: `src/screens/SupervisorRoom.tsx`

The room is rendered as a **SVG-based flat isometric illustration** — no 3D runtime engine.

### Room Layout (SVG viewBox 0 0 800 500)

```
┌─────────────────────────────────────────────────────┐
│          [BACK WALL — MONITORING WALL]               │
│  [O][O][O]  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐  [gauges]   │
│            Monitor 1-5 (clickable)                   │
│                                                      │
│  [EQUIPMENT RACK]    [U-SHAPED CONSOLE]              │
│    Left wall          [👷][👷][👷]                   │
│                                                      │
│  [OPERATOR]  [OPERATOR]    [👷 Supervisor]            │
│   station     station          at console            │
└─────────────────────────────────────────────────────┘
```

### Interactive Wall Monitors
Each of the 5 wall monitors is an `<rect>` with a click handler:

| Monitor | Label | Action |
|---------|-------|--------|
| 1 | FACTORY OVERVIEW | `setActiveView('factory')` → navigateTo('game') |
| 2 | CCTV FEED | `setActiveView('cctv')` → navigateTo('game') |
| 3 | SENSOR DATA | `setActiveView('sensors')` → navigateTo('game') |
| 4 | PRODUCTION STATS | Shows live production count in tooltip |
| 5 | INCIDENT ALERTS | Flashes red when activeIncidents.length > 0 |

Monitors display live data:
- Factory health % on main wall display
- Production count
- Incident count with red warning indicator

### Instrument Gauges
Three circular gauges on the left wall:
1. **HEALTH** — percentage of stations in `ok` status
2. **OUTPUT** — cars produced per game-hour
3. **BALANCE** — financial health (green/amber/red)

### Worker Figures
Simple flat SVG figures (rectangle body + circle head + hard hat) positioned at:
- 2 operator stations (left and right of central console)  
- 1 supervisor at main console (facing the monitoring wall)
- Idle animation: `workerBob` keyframe (subtle up-down oscillation)

### Floor
CSS `checkerboard` SVG `<pattern>`:
```svg
<pattern id="floor-check" width="40" height="40" patternUnits="userSpaceOnUse">
  <rect width="40" height="40" fill="#C8C8C8"/>
  <rect x="20" width="20" height="20" fill="#B0B0B0"/>
  <rect y="20" x="0" width="20" height="20" fill="#B0B0B0"/>
</pattern>
```

---

## State Integration

The supervisor room reads from (read-only, no writes):
- `useFactoryStore` — `stations`, `incidents`
- `useEconomyStore` — `economy.balance`
- `useGameStore` — `gameTime`, `navigateTo`, `setActiveView`

### Derived values displayed:
```ts
const healthPct = Math.round(
  (stations.filter(s => s.status === 'ok').length / stations.length) * 100
);
const activeIncidents = incidents.filter(i => !i.resolved);
const criticalCount   = activeIncidents.filter(i => i.severity === 'critical').length;
```

---

## Camera / Perspective

The SVG uses a hand-drawn isometric perspective (not CSS transform — drawn in flat 2D as if isometric). This avoids GPU-accelerated 3D and keeps it static-host compatible.

The room "top" (back wall with monitors) is at the top of the SVG. The floor recedes toward the bottom of the SVG. Walls are parallelograms simulating the isometric left and right faces.

---

## Navigation

```
Control Room  ──[SUPERVISOR ROOM button]──→  SupervisorRoom
                                                    │
              ←──────[BACK button]─────────────────┘
              
SupervisorRoom ──[click wall monitor]──→  navigateTo('game') + setActiveView(...)
```

---

## Performance Notes

- SVG is static DOM — no React re-render needed for the room structure
- Only the data overlay elements (monitor labels, incident count, health %) re-render on store changes
- Animated elements (worker figures, blinking lights) use CSS keyframes — zero JS animation overhead
- Room is not lazy-loaded (it's a small SVG, not a heavy asset)
