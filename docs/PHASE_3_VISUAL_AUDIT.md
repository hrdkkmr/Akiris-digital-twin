# AKIRIS Phase 3 — Visual Audit
*Completed: 2026-12-04 after full codebase inspection*

---

## Executive Summary

The Phase 2 redesign applied the correct warm industrial colour palette and created structurally sound component architecture. However, the visual output is still a **dashboard with illustrations**, not a factory management game environment. The core problem is not colour — it is the absence of spatial depth, environmental context, and physically plausible factory scenes.

The three highest-impact deficiencies are:
1. The factory floor renders as a horizontal row of small rectangular tiles — there is no isometric perspective, no factory environment, no conveyors as physical objects, no cars moving through production.
2. The supervisor room is a flat 2D SVG drawing. It lacks a proper isometric room structure, genuine depth, and actionable detail on the monitoring wall.
3. CCTV scenes have acceptable car and arm SVG shapes, but no factory floor environment, no depth, and no contextual staging.

---

## Screen-by-Screen Assessment

---

### FactoryFloor (most critical)

**Current state**: Flexbox row of 88px StationTile components grouped into zone sections with header labels. No perspective. No conveyor as a physical object. No vehicles. No machinery visible beyond small Lucide icons inside tiles.

**What works**: Status colours, health bar, alert badge, archetype icon routing, selection ring, zone grouping.

**What is placeholder**: Everything visual. The tiles look like dashboard cards. There is no sense of being in a factory.

**Required replacement**: A single isometric SVG scene showing the factory from above at a 2.5D angle. Stations should be isometric boxes with machine shapes on top. Conveyor belts should be isometric track shapes. Cars should move along the conveyor.

**Can existing StationTile be reused?** Logic only (status colour lookup, archetype mapping, incident badge). The tile rendering itself needs to be rewritten as isometric box drawing functions inside the factory SVG.

---

### SupervisorRoom

**Current state**: SVG drawing with a flat back wall (blue-grey rectangle), a floor (checkerboard rectangle), console (three rectangles), and five rectangular monitor screens. Worker figures are correct SVG shapes and are a good starting point. The gauge circle component is clean. The monitors show functional data (health%, alert count, etc.).

**What works**: Data binding to game state is correct. Monitor click handlers work. Worker figure shapes are plausible. Balance display is correct. The gauge circle is reusable.

**What is placeholder**: The room has no isometric depth. All walls are flat rectangles. There is no sense of a 3D room. The monitoring wall is too small relative to the full SVG and has only six small station tiles that bear no relation to the actual 42 stations. The console is undifferentiated rectangles.

**Required improvement**: 
1. Add proper isometric room perspective (left wall, right wall, back wall as parallelograms, not rectangles).
2. Replace the six-tile mock-up on Monitor 1 with a live 42-station grid colour-coded by status.
3. Make the monitoring wall more prominent and physically convincing.
4. Improve depth layering (back wall behind floor behind console behind workers).

---

### WeldingScene (CCTV)

**Current state**: Animated SVG with:
- Proper car body top-down outline with four wheels, door line, hood/trunk sections.
- Four robotic arm shapes with joint animation.
- SparkCluster component with pulsing core, halo glow, and ray lines.
- Maintenance worker figure.
- Health bar at bottom.
- Status-conditional: sparks appear when ok/warning, maintenance figure when repairing, overlay when critical.

**Assessment**: This is the strongest existing scene. The car outline is detailed. The arm animation works. The sparks are readable.

**What needs improvement**: The floor is completely blank. No environment context. The arms are floating without bases or ceiling mounts. The scene has no background objects (crates, lighting, floor markings). The car has no colour fill — just an outline on a dark background.

**What can be reused**: SparkCluster, RoboticArm, MaintenanceWorker, CarBodyTopDown — all reusable with minor enhancement.

**Required enhancement**: Add factory floor environment (concrete tile grid, yellow safety markings, workstation base structures for the arms, overhead lighting shapes, background crates/equipment at scene edges).

---

### PaintScene (CCTV)

**Current state**: SVG with car side profile (good detail — curved roof, wheel arches, actual wheels), paint booth walls, spray arm shapes, animated paint spray gradient.

**Assessment**: The car side profile is well-drawn. The booth walls create some enclosure feeling. Spray animation works.

**What needs improvement**: Same as WeldingScene — no floor, no environment. The spray arms are simple horizontal lines with no mounting structure. No environmental detail behind the car.

**Can be reused**: CarSideProfile, booth structure, SprayArm — all reusable.

---

### AssemblyScene (CCTV)

**Current state**: SVG with car chassis, component attachment points, maintenance figure, production metrics display.

**Assessment**: The car chassis outline is minimal. The component attachment visualisation is functional but abstract.

**What needs improvement**: Similar to other scenes — needs environmental context, floor, lighting, more recognisable assembly activity.

---

### ConveyorScene (CCTV)

**Current state**: Birds-eye view with conveyor track, multiple car outlines queued, drive wheels, arrow indicators.

**Assessment**: Clear and functional. The perspective works as an overhead view.

**Can be reused with enhancements**: Yes.

---

### MenuScreen

**Current state**: Three mode cards (New Campaign, Continue, Scenarios) with SVG thumbnail icons. Factory silhouette SVG background. Animated scanline overlay. Clock/status at bottom. All functionality preserved from before.

**What works**: Layout is correct. Cards work. Navigation works.

**What needs improvement**: The SVG icons in the card thumbnails are generic. The background factory silhouette is minimal. The overall visual lacks atmospheric depth — it feels like a web app onboarding screen, not a game menu.

**Required enhancement**: Richer factory background with more environmental detail. Card thumbnails should show actual game environment imagery (isometric factory scene preview in New Campaign, CCTV-style preview in Continue, etc.).

---

### GameHUD

**Current state**: Compact top bar with balance, clock, production count, tech availability, mission score, speed controls. All functional.

**Assessment**: Acceptable. No major visual issues. The amber accent update from Phase 2 is correct.

**Lower priority**: Minor polish only.

---

### Other Screens (MissionSelect, Settings, GameOver, MissionComplete, ScenarioSelect)

**Current state**: Correctly styled with warm dark theme and amber accents from Phase 2.

**Assessment**: Acceptable. These are interface screens, not environments. They do not need dramatic visual changes.

---

## Component Reuse Plan

| Component | Reuse? | Action |
|-----------|--------|--------|
| `StationTile.tsx` logic | Yes — status/archetype mapping | Keep data layer, replace rendering in new IsometricFactory SVG |
| `FactoryFloor.tsx` zone data | Yes | Replace layout with IsometricFactoryFloor, keep zone/station data access |
| `WeldingScene.tsx` | Partial | Reuse SparkCluster, RoboticArm, MaintenanceWorker; add environment |
| `PaintScene.tsx` | Partial | Reuse CarSideProfile; add environment |
| `AssemblyScene.tsx` | Partial | Enhance existing scene |
| `SupervisorRoom.tsx` GaugeCircle | Yes | Keep, refine |
| `SupervisorRoom.tsx` WorkerFigure | Yes | Keep, improve |
| All Zustand stores | Yes — untouched | No changes |
| All game engine files | Yes — untouched | No changes |
| `GameHUD.tsx` | Yes | Minor polish only |

---

## Asset Requirements

All assets will be inline SVG (no external file downloads). This keeps the app static-host compatible.

### Required new SVG assets
- **IsometricStationTile**: 3-face isometric box, parameterised by status and archetype
- **IsometricConveyorBelt**: animated parallelogram track sections
- **IsometricCarOnConveyor**: small isometric car shape for the factory floor
- **IsometricWorkerFigure**: isometric worker on the factory floor (not just for supervisor room)
- **FactoryFloorEnvironment**: background floor, pillars, lighting shapes
- **PaintBoothEnvironment**: background for paint scene (walls, vents, lighting)
- **WeldingStationEnvironment**: background for welding scene (gantry, floor markings, crates)
- **SupervisorRoomIsometric**: properly perspective-drawn room interior
- **LiveFactoryMiniMap**: 42-station grid for supervisor monitoring wall

---

## Performance Risks

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Large SVG with 42 animated elements | Medium | Use CSS animations, not JS animation loops; animate only status-change elements |
| Re-rendering factory SVG every game-tick | Medium | Use `React.memo` on tile elements; subscribe to station IDs, not full station objects |
| CCTV scenes running off-screen | Low | `AnimatePresence` already unmounts inactive views |
| SVG filter blur on spark effects | Low | Limit filter elements to CCTV view only, not factory overview |

---

## Implementation Plan (Milestone Order)

| Milestone | Focus | Deliverable |
|-----------|-------|-------------|
| M1 | Audit + architecture | This document + PHASE_3_RENDERING_DECISION.md |
| M2 | Isometric factory floor | `IsometricFactoryFloor.tsx` — full 42-station SVG scene |
| M3 | Supervisor room 42-station map | Live mini-map on Monitor 1 of SupervisorRoom |
| M4 | Supervisor room depth | Proper isometric room perspective |
| M5 | CCTV environment enhancement | Environmental staging for Welding, Paint, Assembly |
| M6 | Menu atmosphere | Richer background scene in MenuScreen |
| M7 | Integration + polish | Connect all screens, test all flows |
| M8 | Git commit + push | All changes committed to game-v2 |
