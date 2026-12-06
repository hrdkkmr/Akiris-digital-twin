# AKIRIS Phase 3 — Rendering Technology Decision
*Decision date: 2026-12-04*

---

## Options Evaluated

### Option A: Enhanced Isometric SVG/CSS (selected)
**Bundle impact**: Zero — no new dependencies  
**WebGL requirement**: None  
**Static hosting**: Compatible  
**Performance**: Guaranteed on any device with a modern browser  
**Integration effort**: Minimal — stays within existing React component model

### Option B: React Three Fiber + Three.js
**Bundle impact**: +580–650KB (gzipped: +180–200KB)  
**WebGL requirement**: Yes — excluded on some older hardware/configurations  
**Static hosting**: Compatible  
**Performance**: Acceptable on modern hardware; risk on integrated graphics with low-power modes  
**Integration effort**: High — new scene management, camera rig, asset pipeline, R3F suspense boundaries

### Option C: Pixi.js (Canvas 2D sprite engine)
**Bundle impact**: +280KB  
**WebGL requirement**: Canvas fallback available  
**Static hosting**: Compatible  
**Performance**: Excellent  
**Integration effort**: Medium — Pixi operates outside React's reconciler; requires manual DOM attachment and lifecycle management

---

## Decision: **Option A — Enhanced Isometric SVG/CSS**

### Rationale

1. **User's stated preference**: "My preferred direction is a cohesive 2.5D isometric factory."

2. **Existing quality floor**: The WeldingScene, PaintScene, and CarBodyTopDown SVG components already demonstrate that inline SVG can achieve the target quality level. The gap is not technology — it is scene composition and environmental detail.

3. **Bundle size**: The current production build is 403KB index.js (gzip: 101KB). Adding Three.js would roughly double this. On slow connections or first loads this matters. SVG adds zero to the bundle.

4. **No new dependency risk**: The project already ships, builds, and hot-reloads correctly. Adding R3F introduces version conflicts, incompatibilities with Vite's default config, and new HMR edge cases.

5. **Game state integration**: SVG elements bound to React state update correctly through React's reconciler. Canvas/WebGL contexts require manual synchronisation with Zustand stores.

6. **The reference quality level is achievable with SVG**: The target reference games are native 3D applications. AKIRIS is a web-based factory management and diagnostic simulator, not a native game. A well-composed isometric SVG factory scene will substantially exceed the current dashboard tile appearance and will look like a proper game environment.

---

## SVG Isometric Rendering Approach

### Coordinate System

Standard isometric projection using screen-space parallelograms:

```
For a tile at grid position (col, row):
  screenX = originX + (col - row) × (tileW / 2)
  screenY = originY + (col + row) × (tileH / 2)
```

Tile dimensions:
- `tileW = 90` (top face screen width)
- `tileH = 44` (top face screen height, ~tileW / 2)
- `tileDepth = 52` (box side height)

### Tile Face Drawing

Each station is an isometric box drawn with three polygons:

```
Top face (rhombus):
  N = (cx,       cy - tileH/2)
  E = (cx + tileW/2, cy)
  S = (cx,       cy + tileH/2)
  W = (cx - tileW/2, cy)
  points: N E S W

Right face (parallelogram, southeast):
  E → S → S+depth → E+depth

Left face (parallelogram, southwest):
  W → S → S+depth → W+depth
```

### Color Convention

```
Top face:    statusColor at 25% lightness (dark base tinted by status)
Right face:  statusColor at 15% lightness (darker side)
Left face:   statusColor at 20% lightness (medium side)
Top stroke:  statusColor at 80% brightness (visible border)
```

### Rendering Order (back-to-front for correct depth)

1. Floor environment (concrete, markings, pillars)
2. Zone background rectangles
3. Conveyor belt shapes
4. Station tiles (body zone, then paint zone, then final zone)
5. Cars on conveyor
6. Workers
7. Overlay effects (glow, selection ring, incident alert badge)
8. Zone labels

### SVG Dimensions

The full factory SVG uses `viewBox="0 0 1600 850"` with `preserveAspectRatio="xMidYMid meet"`. This renders at any container size while maintaining proportions.

For the 42-station mini-map inside the SupervisorRoom monitor, a compact `viewBox="0 0 400 220"` version uses `tileW=28, tileH=14, tileDepth=16`.

---

## Performance Strategy

| Concern | Solution |
|---------|---------|
| Re-rendering 42 tiles per game tick | Memoize StationTile SVG components; subscribe selectively to `station.status` and `station.health` only |
| Conveyor animation | CSS `@keyframes` with `animationPlayState: running/paused` based on game pause state — zero JS per frame |
| Car movement | CSS `animation` on transform — compositor thread, no React re-render |
| CCTV scenes not visible | They are inside `AnimatePresence` — React unmounts them when not shown |
| Glow/filter effects | Only applied in CCTV view (small viewport); not in factory overview |

---

## What SVG Cannot Achieve (and the workaround)

**Dynamic per-frame shadows**: Not practical in SVG. Solution: pre-drawn shadow polygons as part of the tile shape.

**Particle systems**: Limited in SVG. Solution: pre-defined spark ray animations (already working in WeldingScene) rather than runtime particle physics.

**Smooth camera pan/zoom**: SVG viewBox manipulation can achieve this. Use `React.useState` for `viewBox` and `transform` with smooth CSS transitions.

**True 3D depth sorting**: SVG paints in document order. Solution: draw zones in back-to-front order; within a zone, draw columns back-to-front.
