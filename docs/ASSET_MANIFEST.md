# AKIRIS — Asset Manifest

---

## Reference Images (docs/)

| Filename | Source | Purpose |
|----------|--------|---------|
| `reference_factory.png` | Production Line: Factory (Steam screenshot) | Factory floor tile/isometric layout reference |
| `reference_atmosphere.png` | Unknown sci-fi factory game | Dark atmospheric control room reference |
| `Screenshot 2026-12-04 174654.png` | Car Manufacture — Mode Select | Main menu card UI reference |
| `Screenshot 2026-12-04 174707.png` | Car Manufacture — New Game | Setup screen form panels reference |
| `Screenshot 2026-12-04 174728.png` | Automation: Car Company Tycoon | Top-down factory + info panel reference |
| `Screenshot 2026-12-04 174757.png` | Automation: Car Company Tycoon | Vehicle detail card reference |
| `Screenshot 2026-12-04 174820.png` | Car Manufacture — Gameplay trailer | 3D isometric factory overview reference |
| `Screenshot 2026-12-04 174830.png` | Car Manufacture — Gameplay trailer | 3D assembly line close-up reference |
| `Screenshot 2026-12-04 175726.png` | Generic industrial illustration | **Supervisor control room design reference** |
| `Screenshot 2026-12-04 175736.png` | Real-world digital twin product | **Monitor desk + factory map UI reference** |

---

## Runtime Assets

### Fonts (loaded via Google Fonts CDN in `index.html`)
| Font | Weights | Usage |
|------|---------|-------|
| Orbitron | 400, 700, 900 | Display / game titles / HUD |
| JetBrains Mono | 400, 600 | Monospace data readouts |
| Inter | 400, 600 | Body text |

### Icons (lucide-react, bundled)
Used throughout UI. No external icon CDN dependency.

### SVG Assets (inline — no external files)
All game visual assets are inline SVG inside React components:

| Asset | Location | Description |
|-------|----------|-------------|
| Factory silhouette | `MenuScreen.tsx` `MenuBackground()` | Background conveyor grid |
| Car body (top-down) | `WeldingScene.tsx` | Simplified car SVG |
| Car body (side) | `AssemblyScene.tsx` | Side-profile car SVG |
| Car in booth | `PaintScene.tsx` | Paint booth car SVG |
| Robotic arm | `WeldingScene.tsx` | Welding arm SVG |
| Spray arm | `PaintScene.tsx` | Paint spray arm SVG |
| Worker figure | `AssemblyScene.tsx`, `SupervisorRoom.tsx` | Simple flat person SVG |
| Supervisor room | `SupervisorRoom.tsx` | Full isometric room illustration |
| Conveyor track | `ConveyorScene.tsx` | Track + car queue SVG |
| Station tile icons | `StationTile.tsx` | Emoji characters (no SVG) |

---

## Kenney Assets — Status

**Not yet integrated.** The Kenney Factory Kit, Car Kit, and City Kit Industrial are listed in `PHASE_0/ASSET_STRATEGY.md` as Phase 2 assets.

Current implementation uses inline SVG representations instead of imported sprite sheets, which maintains static-host compatibility and zero external dependency.

**Planned Phase 3 integration:**
- Replace inline car SVGs with Kenney Car Kit sprites (rendered at consistent isometric angle)
- Replace worker figures with Kenney character sprites
- Replace machine icons with Kenney Factory Kit tiles
- Integrate sprite sheets with `background-position` animation for conveyor movement

---

## No External Media

No `.mp4`, `.webm`, `.gif`, `.mp3`, `.ogg`, or other binary media files are present in the game source. All visual and audio effects are CSS/SVG/keyframe-based.
