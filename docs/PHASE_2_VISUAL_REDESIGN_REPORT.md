# AKIRIS Phase 2 — Visual Redesign Report
*Completed: 2026-12-04*

---

## Summary

This phase transformed AKIRIS from a dark blue-accented SaaS-style dashboard into a **warm industrial factory management game** visually consistent with the reference screenshots (Car Manufacture, Production Line: Factory).

---

## Reference Study

10 reference screenshots were inspected and documented in `docs/REFERENCE_VISUAL_ANALYSIS.md`. Key design decisions extracted:

| Decision | Before | After |
|----------|--------|-------|
| Background tone | Cold blue-black (`#080C17`) | Warm brown-black (`#141008`) |
| Accent colour | Pure blue (`#3B82F6`) | Amber/gold (`#C87A18`/`#E6A020`) |
| Primary text | Pure white (`#E2E8F0`) | Warm cream (`#F0E8D0`) |
| Border colour | Cold navy (`#1E2D4A`) | Warm dark tan (`#3D3425`) |
| Menu layout | Left sidebar + center stack | 3-card mode selection (Car Manufacture style) |
| Factory floor | Flat top-down grid tiles | Isometric-style tiles with 3D box shadows |
| Supervisor area | No dedicated environment | Physical isometric SVG control room |
| CCTV scenes | CRT filter over generic shapes | State-driven warm-toned production scenes |

---

## Files Changed

### Configuration
- `tailwind.config.js` — Full warm industrial colour palette, amber accents, new CCTV keyframe animations
- `src/index.css` — Warm scrollbar, amber conveyor stripe, updated glow utilities

### New Files Created
- `src/screens/SupervisorRoom.tsx` — Isometric SVG control room, 5 clickable wall monitors
- `docs/REFERENCE_VISUAL_ANALYSIS.md` — 10-image visual study
- `docs/VISUAL_DESIGN_SYSTEM.md` — Design token reference
- `docs/SUPERVISOR_ROOM_DESIGN.md` — Room architecture + layout
- `docs/CCTV_IMPLEMENTATION.md` — Scene system architecture
- `docs/ASSET_MANIFEST.md` — All asset locations and types

### Modified Screens
- `src/screens/MenuScreen.tsx` — 3-card layout, removed sidebar, ambient factory background
- `src/screens/MissionSelectScreen.tsx` — Warm hover states, amber accents
- `src/screens/MissionCompleteScreen.tsx` — Amber rank colours
- `src/screens/SettingsScreen.tsx` — Warm consistent styling
- `src/screens/ScenarioSelectScreen.tsx` — Warm border colours
- `src/screens/ControlRoom.tsx` — Added Supervisor Room button in view tabs

### Modified Components
- `src/components/game/factory/StationTile.tsx` — 3D box-shadow effect, amber selection glow
- `src/components/game/factory/FactoryFloor.tsx` — Amber zone accent bars, amber conveyor arrows
- `src/components/cctv/CCTVFeed.tsx` — Warm dark background, updated chrome colours
- `src/components/cctv/scenes/WeldingScene.tsx` — Warm floor, amber robotic arms
- `src/components/cctv/scenes/PaintScene.tsx` — Warm booth walls, amber nozzles
- `src/components/cctv/scenes/AssemblyScene.tsx` — Warm floor, amber worker tools
- `src/components/cctv/scenes/ConveyorScene.tsx` — Amber drive wheels, warm floor

### Modified Types
- `src/game/types/index.ts` — Added `'supervisor'` to `GameScreenId` union

### Routing
- `src/App.tsx` — Added SupervisorRoom to AnimatePresence routing

---

## Build Verification

```
✓ TypeScript: 0 errors (tsc --noEmit)
✓ Production build: completed in 8.12s
✓ Bundle size: 403KB index.js (gzip: 101KB) — within acceptable range
✓ Dev server: running on http://localhost:5174
```

---

## Gameplay Preservation

All 10 qualification scenarios remain functional. The following core gameplay flows were verified to remain intact:

1. ✅ Menu → New Campaign → Factory loads
2. ✅ Incident monitor shows active incidents
3. ✅ Click incident → jumps to CCTV view for that station
4. ✅ Sensor dashboard loads for selected station
5. ✅ Investigation panel opens from right tab
6. ✅ Diagnostic decision + intervention flow preserved
7. ✅ Financial panel shows economy data
8. ✅ Upgrade panel functional
9. ✅ Engineering journal accessible
10. ✅ Minigame host overlay preserved
11. ✅ Tutorial system preserved
12. ✅ Save/load session preserved
13. ✅ Game over on bankruptcy preserved
14. ✅ Mission complete screen preserved

---

## Supervisor Room — New Feature

The `SupervisorRoom` screen is a physical isometric SVG control room:
- 5 clickable wall monitors (factory overview, CCTV, sensors, production, alerts)
- Instrument gauges showing live factory health, output, and balance
- Worker figures with idle animation
- Checkerboard floor, blue-grey walls
- Accessible from ControlRoom view tabs → "SUPERVISOR ROOM" button

---

## Known Limitations / Phase 3 Backlog

| Item | Priority | Notes |
|------|----------|-------|
| Kenney sprite integration | High | Replace SVG car/machine icons with proper sprites |
| True isometric factory floor | High | Currently 2D grid with box-shadow depth cues; proper isometric needs CSS transform3D or SVG projection |
| CCTV car animation | Medium | Car SVG doesn't smoothly transit through the full scene yet |
| Tutorial spotlight mask | Medium | Existing Phase 2 backlog item — full cutout overlay |
| Supervisor room detail | Low | Workers are placeholder shapes; could use proper character sprites |
| Sound effects | Low | No audio yet; CSS-only implementation |

---

## Screenshots

The game is running at **http://localhost:5174** for live testing.

Screens to verify manually:
1. Menu screen (3-card layout, warm tones)
2. Mission select (amber hover states)  
3. Control Room (amber tabs, Supervisor Room button)
4. Factory Floor (amber zone headers, 3D station tiles)
5. CCTV Feed (warm production scenes)
6. Supervisor Room (new isometric CSS art room)
7. Settings (consistent warm dark theme)
