# ASSET_STRATEGY.md
## Akiris: Factory Rescue — Asset Strategy
**Phase 0 | Version 1.0**
*December 2026*

---

## 1. EXISTING ASSET INVENTORY

### Assets Confirmed in Repository

| Asset | Location | Format | Status | Game Use |
|---|---|---|---|---|
| reference_factory.png | `docs/reference_factory.png` | PNG | Available | Visual target — isometric factory management game |
| reference_atmosphere.png | `docs/reference_atmosphere.png` | PNG | Available | Mood reference — dark atmospheric industrial environment |

**No additional graphic, audio, 3D or animation assets exist in the codebase.**
All current visualizations are React/Recharts code-rendered.

### Visual Description of Reference Assets

**reference_factory.png (Visual Target):**
An isometric factory management game screenshot. Features visible production lines with conveyor belts, robotic assembly arms, cars in various states of assembly, management interface overlays, resource indicators and a detailed industrial floor. Color palette is clean and readable — blues, greys, industrial yellows, with accent colors for status.

**reference_atmosphere.png (Mood Reference):**
A darker, atmospheric, stylized industrial environment. Dramatic lighting with blues, oranges and deep shadows. Heavy machinery detail, cinematic camera angle, immersive depth. This establishes the tonal register — serious, industrial, credible — not cartoonish.

**Direction synthesis:** The game combines the readability and management-game clarity of reference_factory with the atmosphere and drama of reference_atmosphere.

---

## 2. REQUIRED ASSET CATEGORIES

### Category A: Factory Floor Tiles (CRITICAL)

The isometric factory floor is the primary gameplay environment. Must feel industrial and credible.

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Station tile — welding | Welding station base | SVG/PNG | CRITICAL |
| Station tile — paint booth | Paint booth station | SVG/PNG | CRITICAL |
| Station tile — final assembly | Final assembly station | SVG/PNG | CRITICAL |
| Station tile — inspection | Inspection station | SVG/PNG | CRITICAL |
| Station tile — fastening | Fastening station | SVG/PNG | CRITICAL |
| Station tile — alignment | Alignment station | SVG/PNG | HIGH |
| Station tile — torque | Torque application station | SVG/PNG | HIGH |
| Station tile — stamping | Stamping press | SVG/PNG | HIGH |
| Floor tile (plain) | Background factory floor | SVG/PNG | CRITICAL |
| Floor tile (marked) | Painted safety markings | SVG/PNG | HIGH |
| Wall segment | Factory wall panels | SVG/PNG | MEDIUM |
| Support column | Structural column | SVG/PNG | MEDIUM |
| Roof/ceiling elements | Factory ceiling structure | SVG/PNG | LOW |

### Category B: Conveyor System (CRITICAL)

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Conveyor straight (N-S) | Straight conveyor section | SVG animated | CRITICAL |
| Conveyor straight (E-W) | Straight conveyor section | SVG animated | CRITICAL |
| Conveyor corner (NE, NW, SE, SW) | Conveyor direction change | SVG animated | HIGH |
| Conveyor junction | T or X intersection | SVG animated | HIGH |
| Conveyor belt texture | Moving belt visual | CSS animation | CRITICAL |
| Roller table | Stationary transfer table | SVG | MEDIUM |

### Category C: Industrial Machinery (HIGH)

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Robotic arm (idle) | Robot arm default state | SVG | HIGH |
| Robotic arm (working) | Robot arm in motion | SVG animated | HIGH |
| Robotic arm (damaged) | Robot arm fault state | SVG | HIGH |
| Welding robot | Welding-specific robot variant | SVG | HIGH |
| Paint spray robot | Paint arm variant | SVG | HIGH |
| Industrial crane | Overhead lifting unit | SVG | MEDIUM |
| Control panel | Machine interface panel | SVG | HIGH |
| Sensor unit (standard) | Physical sensor box | SVG | HIGH |
| Sensor unit (upgraded) | Advanced sensor box | SVG | MEDIUM |
| Machine guard/barrier | Safety barrier | SVG | MEDIUM |
| Air duct | Ventilation system | SVG | LOW |
| Power distribution unit | Electrical cabinet | SVG | MEDIUM |

### Category D: Vehicles (HIGH)

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Car chassis (bare) | Early assembly stages | SVG/PNG | HIGH |
| Car body (unpainted) | Post-body shop | SVG/PNG | HIGH |
| Car body (painted) | Post-paint zone | SVG/PNG | HIGH |
| Completed car | Final assembly output | SVG/PNG | HIGH |
| Defective car | Flagged/scrap vehicle | SVG/PNG | MEDIUM |
| Car on carrier | Vehicle transport jig | SVG/PNG | MEDIUM |

### Category E: Workers and Technicians (HIGH)

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Worker (standing) | Factory floor worker | SVG/PNG | HIGH |
| Worker (walking) | Moving worker | SVG animated | MEDIUM |
| Technician (mechanical) | Maintenance tech with toolbox | SVG/PNG | HIGH |
| Technician (electrical) | Maintenance tech with electrical kit | SVG/PNG | HIGH |
| Technician (sensor) | Maintenance tech with sensor equipment | SVG/PNG | HIGH |
| Technician (repairing) | Active repair animation | SVG animated | HIGH |
| Technician (traveling) | Moving to station | SVG animated | MEDIUM |
| Player avatar | Operations manager icon | SVG/PNG | MEDIUM |

### Category F: Status Indicators (CRITICAL)

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Alert icon (critical) | Red critical alert | SVG | CRITICAL |
| Alert icon (warning) | Amber warning | SVG | CRITICAL |
| Alert icon (info) | Blue information | SVG | HIGH |
| Alert pulse ring | Animated alert ring | CSS animation | CRITICAL |
| Health bar frame | Station health indicator | SVG | CRITICAL |
| Repair progress ring | Circular repair progress | SVG animated | HIGH |
| Sensor signal waves | Active sensor indicator | SVG animated | HIGH |
| Machine smoke/sparks | Failure visual effect | SVG animated | HIGH |
| Upgrade badge | Gold upgrade indicator | SVG | MEDIUM |
| Fire/overheat effect | Temperature hazard | SVG animated | MEDIUM |

### Category G: UI Elements (CRITICAL)

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Game logo — Akiris: Factory Rescue | Title treatment | SVG | CRITICAL |
| HUD frame elements | Panel borders, dividers | SVG/CSS | CRITICAL |
| Money icon | Financial HUD | SVG | CRITICAL |
| Clock icon | Time display | SVG | CRITICAL |
| Production counter icon | Vehicle count | SVG | CRITICAL |
| Alert bell icon | Notification indicator | SVG | CRITICAL |
| Journal icon | Engineering journal | SVG | CRITICAL |
| Wrench icon | Repair action | SVG | CRITICAL |
| Gear icon | Settings/upgrades | SVG | CRITICAL |
| Person icon | Personnel | SVG | CRITICAL |
| Upgrade arrow | Upgrade UI | SVG | HIGH |
| Lock icon | Locked journal entry | SVG | HIGH |
| Star/rating icons | Mission scoring | SVG | HIGH |
| Map/floor icon | Factory navigation | SVG | HIGH |
| Sensor icons (6+ types) | Per-sensor type | SVG | HIGH |

### Category H: Sound Effects (HIGH)

| Asset | Purpose | Format | Priority |
|---|---|---|---|
| Factory ambient loop | Background industrial noise | MP3/OGG | HIGH |
| Conveyor belt loop | Running conveyor sound | MP3/OGG | HIGH |
| Alert sound (warning) | Amber alert trigger | MP3/OGG | CRITICAL |
| Alert sound (critical) | Red alert trigger | MP3/OGG | CRITICAL |
| Repair complete | Success chime | MP3/OGG | HIGH |
| Repair fail | Failure buzzer | MP3/OGG | HIGH |
| Money credit | Revenue ding | MP3/OGG | HIGH |
| Money debit | Expense sound | MP3/OGG | HIGH |
| Machine failure | Breakdown sound | MP3/OGG | HIGH |
| Upgrade purchase | Confirmation sound | MP3/OGG | MEDIUM |
| Button click | UI interaction | MP3/OGG | MEDIUM |
| Minigame tick | Timer tick | MP3/OGG | MEDIUM |
| Mission complete | Victory fanfare | MP3/OGG | HIGH |
| Game over | Failure sting | MP3/OGG | HIGH |
| Journal open | Paper/mechanical sound | MP3/OGG | LOW |

---

## 3. ASSET SOURCING STRATEGY

### Recommended Approach: SVG-first with Open-License Supplements

**Primary approach: Original SVG illustrations (Phase 1)**

For station tiles, machinery, vehicles and workers, the recommended approach is **hand-crafted SVG** in an isometric style consistent with the reference images. This ensures:
- Perfect brand consistency
- Infinite scalability
- Small file sizes (critical for Vercel deployment)
- Full animation via CSS/Framer Motion
- No licensing concerns

**Where to source or create each category:**

---

### Factory Floor & Machinery: Custom SVG

**Tool:** Inkscape (free, open source) or Figma (web-based, free tier)

**Approach:**
1. Establish the isometric grid unit (e.g., 64×32px diamond)
2. Create a base floor tile template
3. Build each station type as a layered SVG with consistent perspective
4. Export as optimized SVG (use SVGO)
5. Embed directly in React components for animation via Framer Motion

**Realistic effort estimate:** 8–12 hours for a complete, consistent isometric tile set covering all 11 station archetypes. This is non-trivial but achievable.

**Alternative: Kenney Asset Pack**

Kenney.nl provides high-quality, CC0-licensed (fully free, no attribution required) isometric factory assets:

- **Kenney Isometric Pack** — includes factory buildings, machinery, conveyors
- URL to check: `kenney.nl/assets` (search "isometric" and "industry")
- Format: PNG spritesheets + individual PNGs
- License: **CC0 (Creative Commons Zero)** — completely free, no attribution needed
- Limitation: May not include automotive-specific assets; requires careful selection

**Recommendation:** Use Kenney assets as a starting foundation, then augment/override with custom SVG for automotive-specific elements (car bodies, robotic welding arms, paint booths).

---

### Vehicles: Custom SVG

Automotive vehicles are specific enough that no general pack will have them. Create:
- Isometric car at ~4–6 assembly stages
- Each stage clearly distinct (bare chassis → body → painted → windshield → wheels → complete)
- Simple, iconic treatment consistent with the factory tile scale

**Effort:** 4–6 hours for a consistent vehicle progression set.

---

### Workers / Technicians: OpenGameArt or Custom SVG

**OpenGameArt.org** provides CC0 and CC-BY licensed character sprites.

- Search: "worker sprite", "character isometric", "factory worker"
- Verify license before use (some are CC-BY requiring attribution, some CC0)
- **Preferred license: CC0 or CC-BY** — both acceptable; CC-BY requires a credits page

**Alternative:** Simple abstract human figures in SVG (circles + rectangles) for Phase 1, replace with detailed sprites in Phase 2. This avoids blocking on assets during early development.

---

### UI Icons: Heroicons or Lucide React

**Heroicons** (MIT License) — free, clean, React-native SVG icon set
- Available as React components: `@heroicons/react`
- 200+ icons including factory/industrial adjacent symbols
- Already consistent with Tailwind CSS aesthetic

**Lucide React** (ISC License) — alternative to Heroicons, similar quality
- `lucide-react` package
- Covers all required UI icon needs

**Recommendation:** Use Lucide React (already used by many Tailwind-based projects). Supplement with custom SVG for game-specific icons (sensor types, specific machinery).

---

### Sound Effects: Freesound.org (CC0 / CC-BY) or Zapsplat

**Freesound.org:**
- Largest free sound library
- Many sounds available under CC0 (no attribution) or CC-BY (attribution required)
- Search: "factory ambience", "conveyor belt", "industrial alarm", "mechanical repair"
- **Filter by license: CC0** to avoid attribution complexity

**Zapsplat:**
- Free account provides access to 100,000+ sounds
- License: Free for commercial use with attribution OR paid for no attribution
- Good for alarms, UI sounds, mechanical effects

**Recommendation:** Use Freesound CC0 for all sound effects. Compile an attribution file for any CC-BY sounds used.

**Music (ambient factory background):**
- **Free Music Archive** — search "industrial ambient" or "factory drone"
- **Incompetech** (Kevin MacLeod) — CC-BY, well-known, production-quality
- **Pixabay Music** — CC0 ambient tracks available

---

### Animations: CSS + Framer Motion (No External Assets)

All animations will be code-driven:
- Conveyor belt motion: CSS `@keyframes` on background-position
- Machine working state: Framer Motion `animate` prop with rotate/scale
- Alert pulse: CSS `@keyframes` pulse ring
- Vehicle movement: Framer Motion path animation along conveyor SVG paths
- Panel transitions: Framer Motion `AnimatePresence`

This eliminates the need for GIF, sprite sheet or video assets for animations.

---

## 4. ASSET INVENTORY WITH SOURCING PLAN

| Asset Category | Count | Source | License | Estimated Effort | Priority |
|---|---|---|---|---|---|
| Isometric station tiles (11 types) | 11 SVG | Custom SVG (Inkscape/Figma) | Owned | 8h | CRITICAL |
| Conveyor sections (6 types) | 6 SVG | Custom SVG | Owned | 3h | CRITICAL |
| Floor tiles (2 types) | 2 SVG | Kenney CC0 or Custom | CC0 / Owned | 1h | CRITICAL |
| Robotic arm variants (3) | 3 SVG | Custom SVG | Owned | 4h | HIGH |
| Vehicle assembly stages (6) | 6 SVG | Custom SVG | Owned | 5h | HIGH |
| Worker/tech figures (5 types) | 5 SVG | OpenGameArt CC0 or Custom | CC0 / Owned | 3h | HIGH |
| Machine damage effects (3) | 3 SVG | Custom SVG | Owned | 2h | HIGH |
| Status indicator icons | 8 SVG | Custom SVG | Owned | 2h | CRITICAL |
| UI game icons (12+) | 12 SVG | Lucide React | ISC | 0.5h | CRITICAL |
| Game logo | 1 SVG | Custom | Owned | 1h | CRITICAL |
| HUD frame elements | 6 SVG/CSS | Custom | Owned | 2h | CRITICAL |
| Alert sounds (2) | 2 MP3 | Freesound CC0 | CC0 | 0.5h | CRITICAL |
| Factory ambient sound | 1 MP3/loop | Freesound CC0 | CC0 | 0.5h | HIGH |
| Repair/outcome sounds (4) | 4 MP3 | Freesound CC0 | CC0 | 1h | HIGH |
| UI click/interaction sounds (3) | 3 MP3 | Freesound CC0 | CC0 | 0.5h | MEDIUM |
| Mission music (ambient) | 2 MP3 | FMA / Incompetech CC-BY | CC-BY | 0.5h | MEDIUM |
| **TOTALS** | **~95 assets** | | | **~34h** | |

---

## 5. PHASE 1 MVP ASSET SCOPE (Minimum to Ship)

For the initial playable version, the following reduced set is sufficient:

| Asset | Approach |
|---|---|
| Station tiles | Colored CSS rectangles with Tailwind, isometric CSS transform — no artwork needed |
| Conveyors | Animated CSS gradient lines |
| Vehicles | Small colored SVG rectangles moving along conveyor |
| Workers | Colored SVG circle + rectangle (abstract) |
| Status indicators | CSS pulse animations (existing pattern in Tailwind) |
| UI icons | Lucide React (zero effort) |
| Sound | Freesound CC0 — 1 ambient + 2 alert sounds minimum |
| Game logo | Text-based SVG logo |

**This approach delivers a playable game with zero artwork in Phase 1.** Full visual polish is a Phase 2–3 priority.

---

## 6. VISUAL DESIGN DIRECTION

### Color Palette

| Use | Color | Hex | Notes |
|---|---|---|---|
| Background (factory floor) | Deep steel | #1A1D2E | Dark industrial base |
| Station (normal) | Industrial grey | #2D3142 | Machine default |
| Station (warning) | Amber | #F59E0B | Tailwind amber-500 |
| Station (critical) | Danger red | #EF4444 | Tailwind red-500 |
| Station (offline) | Dark grey | #4B5563 | Tailwind grey-600 |
| Station (repairing) | Electric blue | #3B82F6 | Tailwind blue-500 |
| Conveyor belt | Industrial tan | #78716C | Tailwind stone-500 |
| Conveyor motion | Moving highlight | #A8A29E | Tailwind stone-400 |
| Revenue/positive | Green | #10B981 | Tailwind emerald-500 |
| Expense/negative | Red | #EF4444 | Tailwind red-500 |
| Upgraded station | Gold accent | #F59E0B | Tailwind amber-500 |
| HUD panel background | Translucent dark | #111827CC | 80% opacity |
| HUD panel border | Blue-grey | #374151 | Tailwind grey-700 |
| Primary text | Light | #F9FAFB | Tailwind grey-50 |
| Secondary text | Muted | #9CA3AF | Tailwind grey-400 |
| Accent/interactive | Electric blue | #60A5FA | Tailwind blue-400 |

### Typography

| Use | Font | Weight | Notes |
|---|---|---|---|
| Game title | Inter / Orbitron | 800 | Orbitron for industrial feel |
| HUD numbers | JetBrains Mono | 600 | Monospace for readability |
| Panel headers | Inter | 700 | Clean, modern |
| Body text | Inter | 400 | Standard readability |
| Alert text | Inter | 600 | Bold for urgency |

Both Inter and JetBrains Mono are available via Google Fonts (SIL Open Font License — free for all use).
Orbitron is available via Google Fonts (also SIL OFL).

### Visual Hierarchy
1. Active alerts (highest contrast, animated)
2. Station status indicators (color-coded, always visible)
3. Production counter and balance (HUD, persistent)
4. Factory floor (medium contrast — don't compete with alerts)
5. Background elements (low contrast, atmospheric)

---

## 7. ATTRIBUTION AND LICENSING COMPLIANCE

A `CREDITS.md` file must be created in the game directory listing all third-party assets used.

Required for CC-BY assets:
- Artist name
- Asset name
- Source URL
- License type

No attribution required for:
- CC0 assets
- MIT/ISC licensed packages
- Custom-created assets

The license file must be accessible from the game's About or Settings screen.

---

## 8. ASSET PIPELINE TOOLING

| Tool | Purpose | Cost |
|---|---|---|
| Inkscape | SVG creation | Free |
| Figma | Collaborative SVG design | Free tier |
| SVGO | SVG optimization (reduce file size) | Free (npm) |
| Squoosh / TinyPNG | PNG optimization | Free |
| Audacity | Sound editing / normalization | Free |
| FFmpeg | Audio format conversion | Free |
| Google Fonts | Typography | Free |

---

*End of ASSET_STRATEGY.md*
