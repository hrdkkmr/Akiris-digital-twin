# AKIRIS — CCTV System Implementation
*Reference: docs/reference_factory.png, docs/Screenshot 2026-12-04 174830.png*

---

## Overview

The CCTV system provides per-station "camera feeds" showing animated SVG production scenes. Each scene reflects the **actual game state** of the selected station — not a looping video or static image.

---

## Architecture

```
CCTVFeed.tsx
  └── SceneRouter (archetype → scene component)
        ├── WeldingScene    (archetype: welding, fastening, alignment)
        ├── PaintScene      (archetype: pretreatment, painting, curing)
        ├── AssemblyScene   (archetype: engine, wheels, interior, electronics, quality)
        └── ConveyorScene   (archetype: conveyor)
```

### State Mapping (station.status → scene behaviour)
| Status | Scene Behaviour |
|--------|----------------|
| `ok` | Full production running — car moving, arms operating, sparks/spray active |
| `warning` | Running but with amber warning indicator on screen |
| `critical` | Machine halted — car stopped, arms retracted, red alert flashing |
| `offline` | Dark screen / powered down appearance |
| `repairing` | Blue repair light, maintenance animation (slow arm movement) |

---

## WeldingScene

**Visual elements:**
- Dark warm factory floor (`#100E08`)
- Yellow floor safety markings (diagonal stripes at hazard zones)
- Two robotic welding arms (amber `#C87818`) — one each side of conveyor
- Car body SVG (blue `#2B6CB0`) progressing on conveyor
- Welding arc (SVG circle, white/cyan glow, `blur()` filter)
- Spark particles (small SVG circles flying outward with fade animation)
- Status bar at bottom: health/status display

**State-driven animation:**
- Arms: `transform: rotate(30deg)` swinging down when `isRunning`
- Car: CSS `animationPlayState: running / paused` based on status
- Welding arc + sparks: rendered only when `isRunning`
- Repair state: single arm moves slowly, blue ambient glow

---

## PaintScene

**Visual elements:**
- Paint booth enclosure (dark grey walls, slightly visible exhaust vents)
- Car body centered in booth
- Two spray arm SVGs extending from booth walls
- Paint spray as animated radial gradient spreading across car
- Exhaust fan circles at top (animated slow spin)

**State-driven animation:**
- Spray gradient `r` (radius) animates 0 → full when running
- Color of car area updates to reflect paint being applied
- Critical: spray stops, booth vents stop spinning

---

## AssemblyScene

**Visual elements:**
- Warm dark factory floor
- Partial car chassis (the in-progress product)
- 1–2 worker figures (blue uniform, yellow hardhat)
- Component parts appearing and snapping to chassis
- Overhead crane arm (ambient element)
- Crates/parts bins at sides
- Archetype-specific overlay:
  - `wheels`: Wheel shapes appearing at corner positions
  - `engine`: Engine block outline + mechanic leaning over
  - `interior`: Seat/dashboard shapes appearing
  - `electronics`: Wiring loom graphic
  - `quality`: Measurement gauge / inspector figure

---

## ConveyorScene

**Visual elements:**
- Birds-eye view of conveyor track (angled top-down)
- Multiple car bodies queued on conveyor (spaced evenly)
- Track striping animates (conveyor-move keyframe)
- Drive wheel circles at track ends
- Direction arrows (amber)

---

## CCTV Feed Overlay (CCTVFeed.tsx)

The scene is wrapped with:
- **Timestamp**: `HH:MM:SS` game time (top-left)
- **Camera ID**: `CAM-{stationId}` (top-right)
- **Recording indicator**: red dot + "REC" label (pulsing)
- **Station name + archetype** (bottom-left)
- **Status badge** (bottom-right, colour-coded)
- **CRT scanline overlay** (subtle repeating gradient, 3% opacity)

---

## Scene File Locations

```
frontend-game/src/components/cctv/
  CCTVFeed.tsx           ← Container + overlay chrome
  scenes/
    WeldingScene.tsx     ← Welding stations (S01–S12 body zone)
    PaintScene.tsx       ← Paint stations (S13–S24 paint zone)
    AssemblyScene.tsx    ← Final assembly (S25–S42)
    ConveyorScene.tsx    ← Conveyor/transport stations
```

---

## Archetype Routing (in CCTVFeed.tsx)

```ts
const BODY_ARCHETYPES   = ['welding', 'fastening', 'alignment'];
const PAINT_ARCHETYPES  = ['pretreatment', 'painting', 'curing'];
// Everything else → AssemblyScene
// 'conveyor' and 'alignment' → ConveyorScene
```

---

## Performance

- Each scene is a single SVG element — no canvas, no WebGL
- CSS animations run on compositor thread
- Station-specific scenes are lazy via tree-shaking (Vite only bundles used scenes)
- No external assets required — all production imagery is inline SVG
- Multiple CCTV feeds can be rendered simultaneously (one per panel monitor in SupervisorRoom)
