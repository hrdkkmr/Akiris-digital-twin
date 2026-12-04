# GAME_DESIGN_DOCUMENT.md
## Akiris: Factory Rescue — Full Game Design Document
**Phase 0 | Version 1.0**
*December 2026*

---

## 1. ELEVATOR PITCH

You are the new Operations Manager of Akiris Automotive — a struggling factory with aging machines, overworked technicians and production targets that do not forgive mistakes. Keep the line running. Find the failures before they find you. Diagnose problems with real sensor data. Manage your budget. Survive.

**Genre:** Factory management / industrial crisis simulation
**Platform:** Web browser (desktop-first, mobile-compatible)
**Perspective:** Isometric factory floor + management HUD overlays
**Tone:** Tense, credible, procedurally challenging — not cartoonish

---

## 2. CORE GAMEPLAY LOOP

```
OBSERVE → DIAGNOSE → DECIDE → ACT → EVALUATE → REPEAT
```

**Each cycle:**
1. **Observe** — Monitor the factory floor. Watch machine health, production rate, sensor readings and pending alerts.
2. **Diagnose** — Inspect stations showing warnings. Cross-reference sensor data with the Engineering Journal. Identify whether the alert is a minor deviation or an impending failure.
3. **Decide** — Dispatch a technician? Order a part replacement? Run a shadow simulation? Or keep running and risk it?
4. **Act** — Assign personnel, trigger a repair minigame, purchase an upgrade, inject a maintenance window.
5. **Evaluate** — Did the repair work? Did production recover? What did it cost? Did you meet the shift target?
6. **Repeat** — With increasing complexity, simultaneous incidents, tightening budgets and cascading failures.

**Victory state:** Meet all mission objectives (production targets, financial goals, incident limits).
**Defeat state:** Bankruptcy, catastrophic line stoppage, or critical mission objective failure.

---

## 3. FACTORY ECONOMY

### Design Principles
- Money must feel real and meaningful. Spending decisions should require thought.
- Revenue is earned per vehicle produced. Quality affects revenue.
- Operating costs run continuously regardless of output.
- Emergencies are expensive. Prevention is cheaper than cure.
- The player should never feel that money is infinite, but also should not be crushed by arbitrary scarcity at start.

### Starting Capital

| Mission | Starting Capital | Rationale |
|---|---|---|
| Mission 1 (Tutorial) | $500,000 | Comfortable intro, teaches economy without punishing |
| Mission 2 | $350,000 | Moderate pressure |
| Mission 3 | $250,000 | Tight budget, requires efficiency |
| Mission 4 | $200,000 | Very tight — cascading failures drain fast |
| Mission 5 | $150,000 | Crisis mode — blackout costs are punishing |
| Free Play | $500,000 | Configurable |

### Revenue System

**Base revenue per completed vehicle:**

| Vehicle Quality | Revenue |
|---|---|
| A-grade (no defects, FPY pass) | $18,000 |
| B-grade (minor deviations, passed) | $12,000 |
| C-grade (marginal, flagged) | $6,000 |
| Defective (scrapped) | -$1,500 (scrap penalty) |

**Production bonuses:**
- Meeting shift target exactly: +10% revenue on that batch
- Exceeding shift target by 10%+: +20% revenue bonus
- Streak of 3 clean shifts: "Efficiency Premium" +$50,000 flat

**Revenue rationale:** Automotive assembly plants producing mass-market vehicles generate $15,000–$25,000 per unit at OEM margins. These numbers are compressed for gameplay pacing while maintaining proportional relationships.

### Operating Expenses

**Recurring (per in-game hour):**

| Expense | Cost/Hour | Notes |
|---|---|---|
| General overheads (utilities, facilities) | $8,000 | Cannot be reduced |
| Per technician salary | $2,500 | Scales with headcount |
| Machine depreciation | $1,200 | Increases with wear level |
| Energy consumption | $1,800 (base) | Increases +15% per speed upgrade |

**Per-event costs:**

| Event | Cost | Notes |
|---|---|---|
| Standard repair (technician assigned) | $5,000–$15,000 | Varies by station complexity |
| Emergency repair (no tech available) | $25,000–$60,000 | Doubles if rushed |
| Replacement component (standard) | $3,000–$12,000 | Varies by component type |
| Replacement component (expedited) | 3× base cost | No wait time |
| Machine recalibration | $4,000 | After major event |
| Sensor replacement | $2,500 per sensor | Required if sensor fails |
| Production downtime | $12,000/hour | While station is offline |
| Defective vehicle scrap | $1,500 per vehicle | In addition to lost revenue |
| Supplier batch quarantine | $8,000 flat | Preventive hold on bad batch |
| Environmental remediation | $20,000 | If paint environment exceedance |

### Financial Penalties (Mission-triggered)

| Condition | Penalty |
|---|---|
| Missing production target by >10% | -$30,000 per shift |
| Missing production target by >25% | -$75,000 per shift + mission warning |
| Consecutive shift target misses (3+) | Mission failure condition |
| Defect rate exceeding 8% in a batch | -$50,000 customer complaint fine |
| Unacknowledged critical alert (>30 min in-game) | -$10,000 negligence penalty per occurrence |
| Line stopped for >2 hours in-game | -$100,000 contract penalty |

### Upgrade Costs (see Section 5 for full detail)
Ranges from $15,000 (Sensor accuracy L1) to $500,000 (Full line speed L3 package).

### Bankruptcy Condition
- If balance reaches $0 and there is no ongoing production revenue to cover next expense cycle → Game Over: Receivership.
- Warning at $50,000 remaining.
- Final warning at $20,000 remaining.

### Economy Tuning Config
All values exposed in `game_config.json` → configurable without code changes.

---

## 4. EQUIPMENT UPGRADE SYSTEM

### Design Principles
- Upgrades should be strategic purchases with tangible gameplay impact.
- Each upgrade level has diminishing returns at increasing cost.
- Some upgrades trade one resource for another (speed vs. reliability).
- Maximum upgrade level per station: 3 (prevents single-station over-optimization).
- Upgrades persist within a playthrough session and in Free Play.

### Upgrade Categories

#### A. Machine Reliability
*Reduces failure probability and wear accumulation rate.*

| Level | Cost | Effect | Trade-off |
|---|---|---|---|
| L1 | $45,000 | -20% failure probability | None |
| L2 | $120,000 | -40% failure probability, -15% wear rate | +5% energy use |
| L3 | $280,000 | -60% failure probability, -30% wear rate, +10% cycle efficiency | +12% energy use |

#### B. Production Speed
*Increases throughput — vehicles per hour at this station.*

| Level | Cost | Effect | Trade-off |
|---|---|---|---|
| L1 | $60,000 | +10% throughput | +8% wear rate |
| L2 | $160,000 | +22% throughput | +18% wear rate, +10% energy |
| L3 | $380,000 | +38% throughput | +30% wear rate, +20% energy, requires L2 reliability |

#### C. Maintenance Efficiency
*Reduces repair time and technician hours per repair event.*

| Level | Cost | Effect | Trade-off |
|---|---|---|---|
| L1 | $30,000 | -15% repair duration | None |
| L2 | $80,000 | -30% repair duration, enables 1 remote diagnostic | None |
| L3 | $200,000 | -50% repair duration, enables partial remote repair, auto-schedule preventive | +$500/hour tech license cost |

#### D. Energy Efficiency
*Reduces energy consumption — directly reduces hourly overheads.*

| Level | Cost | Effect | Trade-off |
|---|---|---|---|
| L1 | $25,000 | -12% energy cost at station | 3-hour downtime for install |
| L2 | $70,000 | -25% energy cost at station | None |
| L3 | $180,000 | -40% energy cost at station | Requires L2 reliability |

#### E. Sensor Accuracy
*Better sensors = earlier detection of anomalies = cheaper repairs.*

| Level | Cost | Effect | Trade-off |
|---|---|---|---|
| L1 | $15,000 | +1 additional sensor, anomaly detection 10% earlier | None |
| L2 | $40,000 | +2 sensors, anomaly 25% earlier, defect risk model confidence +0.08 | Requires calibration (minigame) |
| L3 | $120,000 | +3 sensors, anomaly 45% earlier, enables predictive maintenance alerts | Annual recalibration required |

**Sensor upgrade gameplay impact:** Directly expands the sensor profile from `sparse` → `mid` → `full`, which the existing backend models recognize and use to deliver higher-confidence predictions. This is a direct connection between upgrade purchase and ML model quality.

#### F. Sensor Sampling Frequency
*Higher frequency = finer-grained anomaly data.*

| Level | Cost | Effect |
|---|---|---|
| L1 | $8,000 | 2× sampling rate — better cycle deviation detection |
| L2 | $22,000 | 5× sampling — catches micro-vibration anomalies |
| L3 | $65,000 | 10× sampling — real-time continuous monitoring, enables predictive alerts |

#### G. Predictive Maintenance AI
*Unlocks AI-driven maintenance recommendations for this station.*

| Level | Cost | Effect | Prerequisite |
|---|---|---|---|
| L1 | $50,000 | Receives defect risk alerts 30 min in-game before predicted failure | Sensor L2 |
| L2 | $130,000 | Automatic maintenance scheduling during windows, 60% penalty avoidance | Sensor L3 |
| L3 | $320,000 | Full predictive maintenance loop — auto-queues technicians, orders parts proactively | Maint Efficiency L2 |

### Upgrade UI
- Station click → upgrade panel opens
- Shows current level, next level description, cost, and clear before/after stats
- Locked upgrades show prerequisites grayed out
- Confirm purchase dialog before deducting

---

## 5. ENGINEERING JOURNAL

### Design Philosophy
The journal is a *detective's casebook*, not a Wikipedia. It provides enough information to narrow down a problem but never hands the player the answer outright. Players must still read sensor data, observe patterns and apply judgment.

### Journal Structure

**Sections (unlock progressively):**

1. **Factory Overview** *(Unlocked from start)*
   - Assembly line diagram
   - 42-station map with zone labels
   - Production flow description
   - Normal operating parameters (throughput targets, FPY baseline)

2. **Machine Manuals** *(Unlock per station category, on first inspection)*
   - Welding station manual: power settings, electrode wear cycles, arc stability norms
   - Paint booth manual: temperature/humidity tolerance bands (normal: 15–28°C, 40–60% RH)
   - Fastening station: torque specs per bolt type, common thread-strip indicators
   - Inspection station: checklist items, pass/fail criteria
   - *(11 manuals total — one per archetype)*

3. **Sensor Reference** *(Unlocks when player first installs a sensor upgrade)*
   - Normal ranges per sensor type
   - Alarm thresholds
   - Common causes of out-of-range readings
   - What "anomaly score 0.8" actually means

4. **Incident Reports** *(Auto-populated as incidents occur in-game)*
   - Timestamped log of every alert, action taken, outcome, cost
   - Searchable
   - Pattern recognition aid: "Station 12 has failed 3 times this shift"

5. **Troubleshooting Procedures** *(Unlock per failure type, on first occurrence)*
   - "Motor overheating" → Check coolant flow, bearing wear, ambient temp, load cycle
   - "Excessive torque variation" → Check tool calibration, batch material consistency
   - "Conveyor jams" → Inspect belt tension, obstruction, speed mismatch
   - "Sensor dropout" → Check wiring, calibration drift, power fluctuation
   - *(20+ failure type entries)*

6. **Known Failure Symptoms** *(Unlocks after player diagnoses 5 different failure types)*
   - Symptom → Likely cause → Investigation path
   - Cross-referenced with sensor readings
   - "If anomaly score >0.75 AND tool wear >0.8 AND it's after shift change → suspect operator + tool compound failure"

7. **Repair Instructions** *(Unlocks when repair minigame is first encountered)*
   - Circuit reconnection guide
   - Mechanical alignment tolerances
   - Sensor calibration procedure
   - Component identification diagrams

8. **Glossary** *(Always available)*
   - FPY (First Pass Yield)
   - Cycle deviation
   - Anomaly score
   - Bottleneck score
   - Tool wear coefficient
   - MTBF (Mean Time Between Failures)

### Journal Unlock System
- New entries auto-appear with a notification badge
- Player can "star" entries for quick access
- Journal grows with the player's experience — fresh players see minimal content
- Campaign rewards can unlock advanced journal sections early

---

## 6. MAINTENANCE PERSONNEL SYSTEM

### Starting Configuration

| Mission | Starting Techs | Type Distribution |
|---|---|---|
| Mission 1 | 3 techs | 1 Mechanical, 1 Electrical, 1 General |
| Mission 2 | 3 techs | 1 Mechanical, 1 Electrical, 1 General |
| Mission 3 | 2 techs | 1 Mechanical, 1 General |
| Mission 4 | 2 techs | 1 Electrical, 1 General |
| Mission 5 | 1 tech | 1 General (crisis scenario) |

### Technician Types

| Type | Specialization | Repair Bonus | Hire Cost | Salary/Hour |
|---|---|---|---|---|
| Mechanical | Motors, conveyors, hydraulics | -30% repair time, -20% cost on mech repairs | $80,000 | $2,500 |
| Electrical | Wiring, sensors, control panels | -30% repair time, -20% cost on elec repairs | $90,000 | $2,800 |
| Sensor & Instrumentation | Sensor calibration, diagnostic equipment | -40% calibration time, can perform remote diagnostics | $95,000 | $3,000 |
| General | All types at base efficiency | No bonus | $60,000 | $2,000 |
| Senior Specialist | All types at expert level | -50% all repair times, +1 simultaneous assignment | $150,000 | $5,500 |

**Note:** Hire costs are one-time. Salary is recurring per in-game hour while tech is on shift.

### Assignment System
- Each technician can be assigned to exactly one task at a time
- Assignment creates a time-to-completion countdown (displayed in HUD)
- Technician becomes available again on completion
- Player can cancel an assignment (tech returns in 25% of original time, repair not done, partial costs applied)
- Unassigned techs remain in the "Available" pool — no passive bonus, no passive action

### Repair Duration Formula
```
base_duration × (1 - tech_specialization_bonus) × (1 - maint_efficiency_upgrade) × difficulty_multiplier
```

Base durations (in-game minutes):
- Minor calibration: 15 min
- Standard component swap: 30 min
- Major mechanical repair: 60 min
- Full station overhaul: 120 min
- Emergency bypass: 20 min (restores 70% function only)

### Hire/Fire System
- Hire via "Personnel" panel (always accessible)
- Hiring takes effect after 1 in-game hour (travel time)
- Firing is immediate but costs 2 hours of severance pay
- Maximum 6 technicians simultaneously (space constraint — upgradeable to 8 at $200,000)

### Tech Fatigue (Advanced mechanic, Mission 3+)
- Techs who complete 3+ repairs in a single shift accumulate fatigue
- Fatigued tech: +20% repair time, +10% failure chance on minigame
- Fatigue clears after a full maintenance window (rest period)
- Can be cleared early with "overtime premium" ($5,000 — motivates the team)

---

## 7. REPAIR MINIGAMES

### Design Principles
- Quick: 30–90 seconds real time maximum
- Clear feedback: success/failure is unambiguous
- Replayable: same type appears many times with procedurally varied parameters
- Accessible: no specialized gaming knowledge required
- Skill-sensitive: better players and better-upgraded techs succeed more reliably

### Minigame 1: Circuit Reconnection
**Triggered by:** Electrical failures, sensor dropouts, control panel faults

**Mechanic:** A circuit diagram shows 4–8 nodes connected by wire paths. Some wires are severed. Player must drag wire segments to reconnect the broken pathways. Valid connections light up. Invalid connections produce a spark effect and do not persist.

**Parameters:**
- Easy: 3 nodes, 1 break, unlimited time
- Medium: 5 nodes, 2 breaks, 60s
- Hard: 8 nodes, 3 breaks, 45s
- Expert: 10 nodes, 4 breaks + 2 deliberate decoys, 30s

**Tech bonus:** Electrical technician reduces required connections by 1, adds 15s to timer.

**Failure penalty:** Partial repair only (station at 60% efficiency). Second attempt available at 50% base cost.

---

### Minigame 2: Mechanical Alignment
**Triggered by:** Conveyor misalignment, robot arm calibration errors, assembly jigs

**Mechanic:** A circular dial with a moving needle and a target tolerance band (green zone). Player must hold a "press" key/button to push the needle into the green zone and release before it overshoots. The needle oscillates at increasing speed each attempt.

**Parameters:**
- Easy: Wide green band (30°), slow oscillation
- Medium: Medium band (20°), moderate oscillation
- Hard: Narrow band (10°), fast oscillation with drift
- Expert: 10° band + drift + vibration interference

**Tech bonus:** Mechanical technician widens the green band by 5°.
**Sensor upgrade bonus:** Visual indicator shows next oscillation direction.

---

### Minigame 3: Sensor Calibration
**Triggered by:** Sensor anomaly, sensor upgrade installation, post-repair calibration

**Mechanic:** A live sensor reading graph scrolls across the screen. A reference signal is shown. Player adjusts two sliders (Gain and Offset) until the sensor reading matches the reference within tolerance. Signals drift slowly.

**Parameters:**
- Easy: One slider, slow drift, wide tolerance
- Medium: Two sliders, moderate drift, medium tolerance
- Hard: Two sliders + noise, fast drift, tight tolerance
- Expert: Three sliders + noise + temperature interference

**Tech bonus:** Sensor tech auto-locks the Offset slider, requiring only Gain adjustment.

---

### Minigame 4: Component Replacement
**Triggered by:** Part failure, component degradation beyond threshold

**Mechanic:** A schematic of the station shows 6–12 labeled components. One or more are highlighted as damaged. Player must identify and click the correct components (in the correct order if multiple). Clicking the wrong component wastes 10 seconds and reduces score. Each component has a brief tooltip description.

**Parameters:**
- Easy: 1 damaged component, all labeled
- Medium: 2 damaged components, partial labels
- Hard: 3 damaged, no labels (must use journal for reference)
- Expert: 4 damaged + 1 deliberately misleading alert

**Journal integration:** Journal's machine manual directly answers "which component is part X?"

---

### Minigame 5: Conveyor Restoration
**Triggered by:** Conveyor jam, belt tension failure, speed mismatch cascade

**Mechanic:** Three conveyor belt segments shown with current speeds (numerical displays). Player must set each segment's speed to match the target flow rate using +/− controls. Mismatched speeds at joins create "jam probability" shown as an animated overflow bar.

**Parameters:**
- Easy: 2 segments, pre-labelled target speeds
- Medium: 3 segments, derive target from production rate
- Hard: 4 segments + environmental temp modifier affecting target speed
- Expert: 5 segments, one sensor offline (target must be inferred)

---

### Minigame Outcomes

| Result | Condition | Effect |
|---|---|---|
| Perfect | Full success, under 50% of time limit | Station restored to 100%, -15% repair cost |
| Success | Full success | Station restored to 100% |
| Partial | Minor errors, all required steps done | Station restored to 85% |
| Fail | Unable to complete or critical error | Station at 50%, retry available at 2× cost |
| Abort | Player cancels | Station unrepaired, emergency bypass offered |

---

## 8. TIME AND DIFFICULTY PROGRESSION

### In-Game Clock
- 1 real second = 5 in-game minutes (default)
- 1 real minute ≈ 5 in-game hours
- Configurable speed: Pause (0×), Normal (1×), Fast (2×), Very Fast (4×)
- Very Fast mode disables some real-time minigames (they auto-resolve with partial success)

### Production Shifts
| Shift | In-game Time | Notes |
|---|---|---|
| Day Shift | 06:00–14:00 | Normal production |
| Evening Shift | 14:00–22:00 | +5% wear accumulation |
| Night Shift | 22:00–06:00 | Operator fatigue effect active, +10% defect rate |

**Maintenance Window:** 05:00–07:00 daily (2 hours) — optimal time for planned repairs (50% cost reduction, no downtime penalty).

### Incident Frequency by Difficulty

| Difficulty | Base Incident Rate | Simultaneous Max | Repair Cost | Production Deadline |
|---|---|---|---|---|
| Easy | 1 incident / 4 in-game hours | 1 | 0.75× | +20% slack |
| Normal | 1 incident / 2 in-game hours | 2 | 1.0× | Standard |
| Hard | 1 incident / 1 in-game hour | 3 | 1.25× | -15% slack |
| Crisis | 2 incidents / 1 in-game hour | 4 | 1.5× | -30% slack |

**All difficulty values are config-driven** in `game_config.json` — not hardcoded.

### Difficulty Escalation (Campaign Progression)
Each mission introduces additional complexity:

| Mission | New Mechanic Introduced |
|---|---|
| 1 | Single incidents, basic repairs |
| 2 | Defective batch events, diagnosis requirement |
| 3 | Simultaneous incidents, bottleneck analysis required |
| 4 | Cascading failures, tech resource shortage |
| 5 | Blackout — multiple systems offline simultaneously, budget crisis |

---

## 9. CAMPAIGN MISSIONS

### Mission 1: The Silent Conveyor
**Tagline:** *First day on the job. It's already broken.*

**Situation:** The player arrives to find a station with an unexplained slowdown. No alarms triggered. Production is quietly below target.

**Initial Conditions:**
- Starting capital: $500,000
- 3 technicians (1 each: Mech, Elec, General)
- All stations operational but Station 7 (Conveyor Feed) has anomaly score 0.65
- Sensor coverage: mixed (70%)

**Objectives:**
1. Identify which station is underperforming (inspect Station 7)
2. Diagnose root cause (conveyor belt tension deviation)
3. Assign technician and complete Conveyor Restoration minigame
4. Meet end-of-shift production target (200 vehicles, Easy difficulty)

**Incidents:** 1 scripted conveyor event, 1 random minor sensor deviation

**Tutorial Integration:** This mission IS the tutorial. Each objective is walked through with contextual prompts.

**Success Criteria:** 200+ vehicles, positive balance, station restored
**Reward:** $50,000 completion bonus, Mechanical Technician hire discount (25%)
**Failure Condition:** Balance hits $0 OR shift ends with <120 vehicles

---

### Mission 2: The Defective Batch
**Tagline:** *The robots are working. The parts aren't.*

**Situation:** A new supplier batch arrived overnight. FPY is quietly collapsing. No machine alarms firing — the problem is upstream.

**Initial Conditions:**
- Starting capital: $350,000
- 3 technicians
- 42 stations running nominally
- Bad batch active on 15% of incoming parts
- Defect rate trending from 2% toward 8%

**Objectives:**
1. Detect the rising defect rate (review production summary)
2. Trace the defect to its batch origin using DefectTraceback
3. Quarantine the bad batch before it contaminates more vehicles
4. Meet modified target (160 vehicles at A/B grade, Hard mode on defect tolerance)

**Incidents:** Defective batch scripted event, 1 random mechanical event

**New Mechanics Introduced:**
- DefectTraceback panel
- Batch quarantine action
- Engineering Journal entry on batch quality

**Success Criteria:** Defect rate below 3%, 160+ quality vehicles
**Reward:** $75,000 bonus, Engineering Journal "Batch Failure Procedures" unlocked
**Failure Condition:** Defect rate exceeds 8% for >30 min in-game, or financial failure

---

### Mission 3: The Hidden Bottleneck
**Tagline:** *Everyone looks fine. Production is dying.*

**Situation:** The factory is producing but significantly below capacity. All stations individually report green status. The problem is structural — a hidden cascade of micro-delays.

**Initial Conditions:**
- Starting capital: $250,000
- 2 technicians (shortage)
- All stations green, but utilization of Station 23 (Final Assembly) at 97%
- Arrival rate mismatched with downstream capacity

**Objectives:**
1. Identify the bottleneck using the Bottleneck Analysis panel
2. Determine contributing factors (cycle time deviation at 3 upstream stations)
3. Choose a fix: speed upgrade at Station 23 OR buffer insertion at Station 20
4. Survive simultaneous minor incidents on Stations 8 and 15 with limited techs
5. Meet production target within budget

**Incidents:** 1 bottleneck-trigger event, 2 simultaneous minor mechanical events

**New Mechanics Introduced:**
- Bottleneck panel
- Speed upgrade purchase
- Simultaneous incident management with limited resources

**Success Criteria:** Throughput within 5% of capacity, positive balance
**Reward:** $100,000 bonus, Speed Upgrade discount (20%), third technician hire unlocked

---

### Mission 4: Cascading Failure
**Tagline:** *One problem became three. Three became seven.*

**Situation:** A tool wear failure on a welding station propagates stress to downstream stations. As each station struggles, its neighbors degrade faster. The player must triage, prioritize and avoid being overwhelmed.

**Initial Conditions:**
- Starting capital: $200,000
- 2 technicians (critical shortage)
- Station 5 (Welding) at 85% wear — impending failure
- Downstream stations (8, 11, 14) beginning to show elevated anomaly scores
- Night shift in progress (operator fatigue active)

**Objectives:**
1. Identify cascading failure pattern before full collapse
2. Prioritize which stations to repair first (critical path analysis)
3. Use shadow simulation to test proposed repair sequence
4. Keep line running throughout — no unplanned full stoppages >30 min
5. Clear all 4 affected stations before end of mission

**Incidents:** Scripted cascade (Stations 5→8→11→14), plus 1–2 random events

**New Mechanics Introduced:**
- Shadow simulation / what-if planning
- Repair prioritization under resource constraint
- Tech fatigue mechanic
- Engineering Journal "Cascade Failure" entry auto-unlocked

**Success Criteria:** All 4 stations repaired, <$180,000 total repair cost, production >130 vehicles
**Reward:** $125,000 bonus, Senior Specialist tech unlock, Sensor upgrade discount

---

### Mission 5: Factory Blackout
**Tagline:** *Nothing is working. Everything is your problem.*

**Situation:** A facility-wide sensor network outage hits during peak production. Anomaly detection goes blind. The player is operating on partial information and must keep the factory running through the crisis while restoring sensor coverage.

**Initial Conditions:**
- Starting capital: $150,000
- 1 technician (critical crisis)
- 60% sensor coverage suddenly drops to 20% (brownfield scenario)
- Defect risk model confidence drops from 0.67 to 0.42
- Multiple stations in unknown state
- Budget critically constrained

**Objectives:**
1. Restore minimum 50% sensor coverage using prioritized sensor reinstallation
2. Manage 3 simultaneous incidents with 1 technician (outsource allowed at 3× cost)
3. Meet reduced production target of 100 quality vehicles under degraded conditions
4. End mission with positive balance

**Incidents:** Sensor network event (scripted), 3 simultaneous major failures, 2 minor incidents

**New Mechanics Introduced:**
- Outsourced repair (expensive emergency option)
- Sensor restoration priority planning
- Operating under ML model uncertainty

**Success Criteria:** 100+ quality vehicles, 50%+ sensor coverage restored, positive balance
**Reward:** $200,000 bonus, all journal sections unlocked, Free Play mode unlocked

---

### Free Play / Endless Mode
*Unlocked after completing Mission 5*

**Configuration options:**
- Starting capital: $100,000–$2,000,000
- Starting technicians: 1–6
- Difficulty: Easy / Normal / Hard / Crisis
- Sensor scenario: full / mixed / brownfield
- Failure frequency multiplier: 0.5×–3×

**Scoring:**
- Cumulative score based on: vehicles produced, quality rate, balance maintained, incidents resolved
- Weekly leaderboard (if multiplayer/cloud save implemented)

**Endless progression:**
- Incidents slowly increase in frequency (logarithmic curve)
- Budget pressure increases every 5 in-game days
- New station archetypes (Chemical bath, CMM inspection) unlock after milestones

---

## 10. SCORING SYSTEM

**Score = Base Production Score + Quality Multiplier + Financial Score + Speed Bonus + Penalty Deductions**

```
Base Production Score   = vehicles_produced × 100
Quality Multiplier      = (A_grade_pct × 1.5) + (B_grade_pct × 1.0) + (C_grade_pct × 0.5)
Financial Score         = (final_balance / starting_capital) × 50,000
Speed Bonus             = max(0, (time_remaining / total_mission_time)) × 20,000
Penalty Deductions      = sum(all_financial_penalties_incurred) × 0.1

Final Score = Base × Quality + Financial + Speed - Deductions
```

**Score tiers:**
- S-rank: 150,000+
- A-rank: 100,000–149,999
- B-rank: 60,000–99,999
- C-rank: 30,000–59,999
- D-rank: Below 30,000 (mission completed but barely)

**Score is calculated locally — AI/ML outputs do not directly determine score.**

---

## 11. GAME INTRODUCTION AND TUTORIAL

### Opening Cinematic (Web-native Implementation)

**Approach:** CSS/SVG animated sequence using Framer Motion + layered text reveals. No video file required. Approximately 60–90 seconds with skip option.

**Sequence:**

**Scene 1 (0–10s):** Black screen. Sound of an automotive factory floor fading in. Text appears: *"Somewhere in the industrial heartland..."*

**Scene 2 (10–25s):** An isometric factory silhouette animates into view — building outline appears piece by piece. Factory lights flicker on. Conveyor belts begin moving.

**Scene 3 (25–40s):** A new message appears on screen — a notification. *"Akiris Automotive — Operations Manager Required. Factory floor reporting anomalies. Production targets at risk. Report immediately."*

**Scene 4 (40–60s):** Camera "zooms" (CSS scale transform) into the factory floor. Individual stations light up. Some are green, some are yellow. One is red and pulsing.

**Scene 5 (60–75s):** Player name prompt (optional). *"Your first day. The factory is already in trouble."*

**Scene 6 (75–90s):** Fade to main menu.

**Main Menu elements:**
- Factory floor visualization as background (animated, subtle)
- Menu options: New Game / Campaign / Free Play / Settings / Journal (locked until first play)
- Version and attribution

### Tutorial (Mission 1 Integrated)

The tutorial is woven into Mission 1 and is non-skippable on first run.

**Tutorial Steps:**
1. **Factory Navigation** — "Click on any station to inspect it." → Arrow pointing to Station 7.
2. **Station Inspection** — "This is the Station Detail panel. Check the Anomaly Score." → Tooltip on anomaly reading.
3. **Reading Sensor Data** — "The vibration sensor is reading above normal range. See the orange indicator." → Sensor panel explanation.
4. **Consulting the Journal** — "Before acting, check your Engineering Journal. Press J." → Opens journal to Conveyor manual entry.
5. **Assigning a Technician** — "Now assign a technician. Click 'Assign Tech' and select your Mechanical Technician." → Personnel panel.
6. **Completing a Repair** — "Your tech has started. When the minigame appears, follow the instructions." → Conveyor Restoration minigame introduction.
7. **Watching the Outcome** — "Station restored. Notice the anomaly score returned to normal and production rate increased."
8. **Checking Finances** — "Every repair costs money. Check your financial panel." → Economy HUD highlight.
9. **Meeting the Target** — "You need 200 vehicles by end of shift. Watch the production counter." → Production HUD.

**Tutorial can be replayed** from the Settings menu.

---

*End of GAME_DESIGN_DOCUMENT.md*
