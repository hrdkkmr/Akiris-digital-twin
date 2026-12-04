# AKIRIS Visual Design System
*Derived from reference screenshot analysis — 2026-12-04*

---

## Design Philosophy

AKIRIS uses a **warm dark industrial** aesthetic inspired by Car Manufacture, Production Line: Factory, and real-world digital twin control rooms.

The system is NOT:
- Pure cyberpunk (no neon-on-black cold palette)
- SaaS dashboard (no blue-grey enterprise UI)
- Pixel art or low-resolution retro

The system IS:
- Warm dark brown-black backgrounds (not cold navy)
- Amber/gold accents (not pure blue)
- Cream text (not pure white)
- Industrial typography with technical readouts
- Physical-feeling spaces (supervisor room, factory floor)

---

## Colour Palette

### Backgrounds (warm dark)
| Token | Hex | Usage |
|-------|-----|-------|
| `game-bg` | `#141008` | Root page background |
| `game-surface` | `#1C1612` | Card surfaces |
| `game-panel` | `#221E16` | Panel backgrounds |
| `game-elevated` | `#2A2418` | Elevated panels, dropdowns |
| `game-border` | `#3D3425` | All borders |
| `game-hover` | `#322A1C` | Hover states |

### Accent (amber / gold)
| Token | Hex | Usage |
|-------|-----|-------|
| `accent` | `#C87A18` | Default accent |
| `accent-bright` | `#E6A020` | Highlighted labels, active tabs |
| `accent-glow` | `#F0C040` | Glow effects, money values |

### Status Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `status-ok` | `#22C55E` | Operational stations |
| `status-warning` | `#F59E0B` | Degraded performance |
| `status-critical` | `#EF4444` | Failure / critical fault |
| `status-offline` | `#475569` | Powered down |
| `status-repair` | `#3B82F6` | Under maintenance |

### Text (warm cream)
| Token | Hex | Usage |
|-------|-----|-------|
| `text-primary` | `#F0E8D0` | Main body text |
| `text-secondary` | `#B4A882` | Secondary labels |
| `text-muted` | `#6B5F42` | Disabled / metadata |
| `text-disabled` | `#3D3425` | Inactive elements |

### Factory Environment
| Token | Hex | Usage |
|-------|-----|-------|
| `floor-concrete` | `#8C8878` | Factory floor concrete |
| `floor-marking` | `#C8A820` | Yellow floor safety markings |
| `conveyor-dark` | `#3A3530` | Conveyor rail colour |
| `car-blue` | `#2B6CB0` | Primary vehicle colour |
| `machine-arm` | `#C87818` | Robotic arm amber |

### Supervisor Room
| Token | Hex | Usage |
|-------|-----|-------|
| `room-wall` | `#7090B0` | Wall surfaces |
| `room-floor-a` | `#C8C8C8` | Checkerboard light tile |
| `room-floor-b` | `#B0B0B0` | Checkerboard dark tile |
| `room-desk` | `#A0B8C8` | Desk surfaces |
| `room-monitor` | `#1A2838` | Monitor screen bg |
| `room-worker` | `#3050A0` | Worker uniform |
| `room-hardhat` | `#F0C020` | Hard hat yellow |

---

## Typography

| Role | Font | Usage |
|------|------|-------|
| Display | Orbitron | Game title, HUD numbers, screen headers |
| Mono | JetBrains Mono | Sensor values, timestamps, station IDs, all data readouts |
| Body | Inter | Descriptions, journal text, labels |

### Type Scale
```
Tiny label:    9px  font-mono tracking-widest uppercase (HUD metric labels)
Small:        10px  font-mono (station IDs, metadata)
Body:         12px  font-body (descriptions)
Label:        13px  font-mono font-semibold (panel headers)
Subhead:      14px  font-display (section headers)
Title:        24px  font-display font-bold (screen titles)
Hero:         72px  font-display font-black (main menu title)
```

---

## Component Patterns

### Panel Card
```
bg-game-panel border border-game-border rounded-xl
Left accent bar: 2px amber left border on header
```

### Button — Primary
```
bg-accent/20 border border-accent/60 text-accent-bright
hover: bg-accent border-accent text-game-bg
```

### Button — Secondary
```
bg-game-panel border border-game-border text-text-secondary
hover: border-game-hover text-text-primary
```

### Button — Destructive
```
bg-status-critical/10 border border-status-critical/30 text-status-critical
hover: bg-status-critical/20 border-status-critical/60
```

### Tab Bar
```
Active:   border-b-2 border-accent text-accent-bright bg-game-bg/40
Inactive: border-b-2 border-transparent text-text-muted hover:text-text-secondary
```

### Status Badge
```
Pill shape: rounded-full px-2 py-0.5 text-[9px] font-mono font-bold
ok:       bg-status-ok/20 text-status-ok border border-status-ok/30
warning:  bg-status-warning/20 text-status-warning border border-status-warning/30
critical: bg-status-critical/20 text-status-critical border border-status-critical/30
```

### HUD Metric
```
Label: font-mono text-[9px] tracking-widest text-text-muted uppercase
Value: font-display text-sm font-bold text-text-primary
```

---

## Motion & Animation

| Animation | Duration | Easing | Usage |
|-----------|----------|--------|-------|
| Screen transition | 180ms | linear | Between screens (AnimatePresence mode="sync") |
| Panel slide-in | 200ms | easeOut | Panels appearing |
| Conveyor move | 1s | linear infinite | Factory conveyor belt |
| Pulse warning | 2s | ease-in-out infinite | Warning status tile |
| Pulse critical | 0.8s | ease-in-out infinite | Critical status tile |
| Car move | 4s | linear infinite | Car traversing station in CCTV |
| Arm swing | 2s | ease-in-out infinite | Robotic arm in CCTV |
| Weld spark | 0.3s | ease-out forwards | Individual spark particles |
| Worker bob | 1.5s | ease-in-out infinite | Supervisor room worker idle |
| Gauge fill | 3s | ease-out forwards | Instrument gauge fill on load |

---

## Screen-by-Screen Application

| Screen | Background | Accent | Key Visual |
|--------|-----------|--------|-----------|
| Menu | game-bg + factory silhouette | Amber cards + hover glow | 3-card mode selection |
| Intro | game-bg + cinematic overlay | Amber HUD elements | Opening sequence |
| Mission Select | game-surface | Amber selected border | Card grid |
| Scenario Archive | game-surface | Amber | Card grid |
| Control Room | game-bg | Amber tabs + incident badges | 3-panel layout |
| Supervisor Room | room-wall + checkerboard floor | Amber monitor labels | Isometric CSS room |
| Factory Overview | game-bg | Amber zone headers | Isometric tile grid |
| CCTV Feed | #100E08 near-black | Amber status bar | SVG production scene |
| Sensor Dashboard | game-surface | Amber charts | Live sensor graphs |
| Settings | game-surface | Amber toggles | Form panels |
| Mission Complete | game-bg | Amber/gold rank | Victory display |
| Game Over | game-bg | Red critical | Failure display |
