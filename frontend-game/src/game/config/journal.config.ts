// ============================================================
// AKIRIS: FACTORY RESCUE — Engineering Journal Configuration
// ============================================================

export interface JournalEntry {
  id: string;
  section: 'overview' | 'manuals' | 'sensors' | 'incidents' | 'troubleshooting' | 'symptoms' | 'repairs' | 'glossary';
  title: string;
  tags: string[];
  content: string;
  relatedIncidentTypes?: string[];
  relatedArchetypes?: string[];
  unlockCondition: 'always' | 'on_first_incident' | string;
}

export const JOURNAL_ENTRIES: JournalEntry[] = [
  // ── OVERVIEW ────────────────────────────────────────────────

  {
    id: 'overview_intro',
    section: 'overview',
    title: 'Factory Operations Overview',
    tags: ['overview', 'aurora', 'line a', 'zones', 'stations', 'intro'],
    content:
      'Aurora Motors Line A is a 42-station automated assembly line organized into three sequential zones: Body Shop (S01–S12), Paint Zone (S13–S24), and Final Assembly (S25–S42). Each zone handles a distinct phase of vehicle production and feeds directly into the next.\n\n' +
      'Body Shop houses 5 welding stations (S01–S05), 3 fastening stations (S06–S08), 3 alignment stations (S09–S11), and one body inspection checkpoint (S12). Structural integrity defects originating here carry through the entire line and are the most expensive to rework.\n\n' +
      'Paint Zone begins with three pretreatment baths (S13–S15) that strip and phosphate the body before painting. Four paint booths (S16–S19) apply the base and clear coats, followed by three curing ovens (S20–S22) and two paint quality inspectors (S23–S24). Temperature and humidity deviations in this zone are the primary cause of Grade C output.\n\n' +
      'Final Assembly covers chassis torque (S25–S29), electrical harnessing (S30–S33), fluid fill (S34–S35), trim and interior fit (S36–S39), and two final inspection stations (S40–S41) culminating in the full Final Test stand (S42). Your throughput target is set at the beginning of each shift — monitor production flow carefully to meet it.',
    unlockCondition: 'always',
  },

  {
    id: 'overview_economy',
    section: 'overview',
    title: 'Financial Management',
    tags: ['economy', 'revenue', 'costs', 'bankruptcy', 'salary', 'burn rate', 'budget'],
    content:
      'Revenue is earned per completed vehicle. Grade A vehicles earn $18,000 each, Grade B earns $12,000, and Grade C earns $6,000. Defective vehicles that fail final inspection incur a $1,500 rework penalty rather than generating revenue.\n\n' +
      'Hourly fixed costs total approximately $11,000 per hour in a standard configuration: $4,500 in energy and facility overhead, $3,500 in base technician salaries, and $3,000 in consumables. Hiring additional technicians increases the salary component proportionally.\n\n' +
      'A bankruptcy warning triggers when cash falls below $50,000. At that threshold, unacknowledged incident penalties are doubled and the ability to hire new technicians is suspended. If cash reaches zero the game ends immediately.\n\n' +
      'Managing burn rate is essential. Watch the Financial Panel\'s burn bar: when burn rate exceeds your revenue rate, you are losing money every hour. Increase production throughput, reduce repair emergencies, and avoid speculative upgrades when margins are thin.',
    relatedIncidentTypes: ['penalty'],
    unlockCondition: 'always',
  },

  // ── MANUALS ─────────────────────────────────────────────────

  {
    id: 'manual_welding',
    section: 'manuals',
    title: 'Welding Station Manual',
    tags: ['welding', 'spot welder', 'body shop', 'arc', 'resistance', 'S01', 'S02', 'S03', 'S04', 'S05'],
    content:
      'The five Body Shop welding stations (S01–S05) use resistance spot-welding to join stamped steel body panels. Each station operates a dual-arm spot welder with a nominal cycle time of 48 seconds (sigma 4.0s) and runs up to 2 vehicles concurrently.\n\n' +
      'Key sensors: torque, vibration, temperature, motor_current. Electrode tip wear is the leading cause of weld quality degradation; worn tips increase spatter and reduce nugget consistency. Monitor torque and vibration readings — elevated vibration with normal torque indicates loose gun mounts, while high torque with low motor current suggests electrode sticking.\n\n' +
      'Common failure modes: tool_wear (electrode tips), mechanical_jam (wire-feed or arm seizure), electrical_fault (transformer or servo drive), overheating (transformer thermal trip).\n\n' +
      'Maintenance notes: Electrode tips should be dressed every 300 cycles and replaced at 800 cycles. Keep the transformer coolant loop flushed; blocked coolant is the most common cause of thermal trip events. Welding stations benefit most from Reliability upgrades to reduce wear accumulation.',
    relatedArchetypes: ['welding'],
    relatedIncidentTypes: ['tool_wear', 'mechanical_jam', 'electrical_fault', 'overheating'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_fastening',
    section: 'manuals',
    title: 'Fastening Station Manual',
    tags: ['fastening', 'nutrunner', 'torque', 'bolts', 'body shop', 'S06', 'S07', 'S08'],
    content:
      'Three fastening stations (S06–S08) apply structural bolts across the body shell using DC electric nutrunners. Nominal cycle time is 30 seconds (sigma 3.0s), single vehicle per cycle. The full sensor profile covers torque, vibration, temperature, and motor_current.\n\n' +
      'Each nutrunner applies bolts to a programmed torque angle using an angle-torque tightening strategy. The control unit logs every fastening result and flags any that fall outside the ±10% tolerance window as a Non-Conformance. A batch of non-conformances often precedes a calibration_drift incident.\n\n' +
      'Common failure modes: tool_wear (nutrunner spindle/socket), calibration_drift (angle sensor drift), electrical_fault (servo drive controller), mechanical_jam (spindle jam from debris).\n\n' +
      'Key tip: If torque readings fluctuate without a corresponding speed drop, suspect the socket or spindle rather than the drive. Sensor Accuracy upgrades directly reduce the window in which calibration drift goes undetected.',
    relatedArchetypes: ['fastening'],
    relatedIncidentTypes: ['tool_wear', 'calibration_drift', 'electrical_fault', 'mechanical_jam'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_alignment',
    section: 'manuals',
    title: 'Alignment Station Manual',
    tags: ['alignment', 'fixture', 'body shop', 'door gaps', 'panel fit', 'S09', 'S10', 'S11'],
    content:
      'Three alignment stations (S09–S11) fixture and measure body panel gaps before the body enters the paint zone. Nominal cycle time is 33 seconds (sigma 3.0s), single vehicle. These stations run a mid-tier sensor profile with temperature monitoring only.\n\n' +
      'Alignment uses a laser measurement system and hydraulic clamping fixtures. The measurement system records 24 gap-and-flush checkpoints per vehicle. Any reading outside ±0.3mm triggers a manual rework flag. Fixture wear causes systematic offset errors that can persist across dozens of vehicles before detection.\n\n' +
      'Common failure modes: conveyor_misalignment (fixture shuttle drift), mechanical_jam (clamp mechanism), calibration_drift (laser reference shift), sensor_fault (position encoder).\n\n' +
      'Alignment defects are especially costly because they cannot be corrected after paint. If body inspection at S12 is reporting elevated defect rates, trace back through the alignment stations first.',
    relatedArchetypes: ['alignment'],
    relatedIncidentTypes: ['conveyor_misalignment', 'mechanical_jam', 'calibration_drift', 'sensor_fault'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_pretreatment',
    section: 'manuals',
    title: 'Pretreatment Station Manual',
    tags: ['pretreatment', 'phosphate', 'bath', 'cleaning', 'paint zone', 'S13', 'S14', 'S15'],
    content:
      'Three pretreatment stations (S13–S15) clean, degrease, and phosphate the body shell before painting. Nominal cycle time is 44 seconds (sigma 3.4s), running up to 2 vehicles concurrently. These stations use mid-tier sensors (temperature only).\n\n' +
      'The pretreatment sequence consists of alkaline degreasing, fresh-water rinse, iron phosphating, another rinse, and a final activating rinse. Bath chemistry must be maintained within tight pH and concentration windows. Temperature deviations directly affect phosphate crystal structure, which governs paint adhesion.\n\n' +
      'Common failure modes: batch_contamination (bath chemistry off-spec), overheating (tank heater runaway), sensor_fault (pH or temperature probe), conveyor_misalignment (body entry alignment in bath frame).\n\n' +
      'If paint adhesion failures appear at S23–S24 inspection, audit the pretreatment bath logs first. pH drift of even 0.3 units below 3.2 will degrade phosphate coverage and cause spotting defects visible after curing.',
    relatedArchetypes: ['pretreatment'],
    relatedIncidentTypes: ['batch_contamination', 'overheating', 'sensor_fault', 'conveyor_misalignment'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_painting',
    section: 'manuals',
    title: 'Paint Booth Manual',
    tags: ['painting', 'bell atomizer', 'paint booth', 'paint zone', 'S16', 'S17', 'S18', 'S19', 'env_sensitive'],
    content:
      'Four paint booths (S16–S19) apply base coat and clear coat using high-speed rotary bell atomizers. Standard cycle time is 52 seconds (sigma 4.5s) with capacity for 2 vehicles. These stations are environment-sensitive: temperature above 25°C or relative humidity above 65% degrades atomization quality.\n\n' +
      'Paint Booth 2 (S17) is the line bottleneck — it runs at 58 seconds per cycle with single-vehicle capacity due to a widebody fixture for SUV variants. Throughput through S17 caps the entire paint zone. Any incident at S17 cascades immediately to a backlog at S16, S18, and S19.\n\n' +
      'All four booths run full sensor profiles: torque, vibration, temperature, motor_current. Bell bearing wear is the most common consumable failure; a worn bearing causes uneven atomization and orange-peel texture defects that only appear after curing.\n\n' +
      'Prioritize Reliability upgrades on S17 above all other paint booths. A single mechanical_jam at S17 during a high-production shift can cost $35,000+ in idle-line penalties.',
    relatedArchetypes: ['painting'],
    relatedIncidentTypes: ['tool_wear', 'mechanical_jam', 'overheating', 'electrical_fault'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_curing',
    section: 'manuals',
    title: 'Curing Oven Manual',
    tags: ['curing', 'oven', 'bake', 'temperature', 'paint zone', 'S20', 'S21', 'S22', 'env_sensitive'],
    content:
      'Three curing ovens (S20–S22) bake the applied paint at 140°C for the nominal 60-second cycle (sigma 2.8s), accommodating 2 vehicles simultaneously. Curing is environment-sensitive: external ambient temperature affects warm-up time and energy consumption significantly.\n\n' +
      'The ovens use a recirculating hot-air convection system with a natural gas burner. Temperature uniformity within ±3°C across the oven volume is required for consistent paint hardness. Cold spots cause under-cure (soft paint, prone to scratching), while hot spots cause over-cure (brittleness and micro-cracking in clear coat).\n\n' +
      'Sensor profile is mid-tier (temperature only). Burner ignition failures and blower motor faults are the most common incidents. Because temperature is the only sensor type, early detection of heating system degradation relies heavily on trend monitoring — invest in Sensor Frequency upgrades to catch gradual drift.\n\n' +
      'Common failures: overheating (burner runaway), electrical_fault (blower drive), mechanical_jam (conveyor inside oven), sensor_fault (thermocouple drift).',
    relatedArchetypes: ['curing'],
    relatedIncidentTypes: ['overheating', 'electrical_fault', 'mechanical_jam', 'sensor_fault'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_torque',
    section: 'manuals',
    title: 'Torque Station Manual',
    tags: ['torque', 'dc tool', 'fastener', 'final assembly', 'S25', 'S26', 'S27', 'S28', 'S29'],
    content:
      'Five torque stations (S25–S29) in Final Assembly apply chassis and powertrain fasteners using programmable DC torque tools. Standard cycle time is 30 seconds (sigma 2.6s), single vehicle. All five run full sensor profiles: torque, vibration, temperature, motor_current.\n\n' +
      'Torque Station 2 (S26) is a shadow bottleneck operating at 38 seconds per cycle due to a complex multi-angle tightening sequence for subframe-to-body fasteners. Under normal load S26 is not the constraint, but during surge periods or when S25 or S27 have incidents, S26 becomes the pacing station.\n\n' +
      'Fastening quality is validated in-process by the DC tool controller. All joints must meet angle-torque curve requirements. Out-of-spec results at S26 often correlate with upstream alignment issues from S09–S11 — the subframe cannot seat correctly if body panel geometry is off.\n\n' +
      'Most common failures: tool_wear (socket and reaction arm), calibration_drift (angle encoder), electrical_fault (tool controller), mechanical_jam (impact socket seizure).',
    relatedArchetypes: ['torque'],
    relatedIncidentTypes: ['tool_wear', 'calibration_drift', 'electrical_fault', 'mechanical_jam'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_electrical',
    section: 'manuals',
    title: 'Electrical Station Manual',
    tags: ['electrical', 'harness', 'wiring', 'final assembly', 'S30', 'S31', 'S32', 'S33'],
    content:
      'Four electrical stations (S30–S33) install vehicle wiring harnesses, connectors, fuse boxes, and ECU modules. Nominal cycle time is 33 seconds (sigma 3.8s), single vehicle per pass. Sensor profile is sparse — no automated sensors are fitted; this is the most manually intensive zone on the line.\n\n' +
      'Electrical stations have the highest inherent defect rate among assembly stations (0.0006 base defect probability). Harness routing errors, missed connector locks, and bent pin contacts are the dominant failure modes and are rarely caught until final test at S42.\n\n' +
      'Common incidents: electrical_fault (ESD damage to ECU, controller fault), mechanical_jam (connector press tool jam), sensor_fault (continuity tester failure). The lack of continuous automated sensors means incidents are detected later than in other zones.\n\n' +
      'Invest early in Sensor Accuracy and Sensor Frequency upgrades on electrical stations — adding monitoring points dramatically reduces late-detection penalties. Predictive Maintenance upgrade at L1 provides 30-minute fault warnings that are especially valuable here.',
    relatedArchetypes: ['electrical'],
    relatedIncidentTypes: ['electrical_fault', 'mechanical_jam', 'sensor_fault'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_fluid_fill',
    section: 'manuals',
    title: 'Fluid Fill Station Manual',
    tags: ['fluid fill', 'coolant', 'brake fluid', 'oil', 'final assembly', 'S34', 'S35'],
    content:
      'Two fluid fill stations (S34–S35) charge the vehicle with engine coolant, brake fluid, power steering fluid, washer fluid, and engine oil. Nominal cycle time is 28 seconds (sigma 2.4s), single vehicle. Mid-tier sensors cover temperature only.\n\n' +
      'Each station uses a multi-circuit vacuum fill system that evacuates then backfills each circuit simultaneously. Circuit isolation is verified by pressure hold before the vehicle moves on. A failed pressure hold at any circuit triggers an automatic quarantine flag.\n\n' +
      'Fluid fill is the fastest station in Final Assembly — this is intentional to prevent it from becoming a constraint. However, batch_contamination incidents (fluid cross-contamination or specification mix-up) can affect dozens of vehicles before detection.\n\n' +
      'Common failures: batch_contamination (fluid spec error, storage tank contamination), mechanical_jam (fill nozzle seizure), sensor_fault (flow or pressure transducer). Temperature sensors monitor fluid viscosity indirectly; cold-soak ambient conditions in winter increase fill time variance.',
    relatedArchetypes: ['fluid_fill'],
    relatedIncidentTypes: ['batch_contamination', 'mechanical_jam', 'sensor_fault'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_trim',
    section: 'manuals',
    title: 'Trim & Interior Station Manual',
    tags: ['trim', 'interior', 'fit', 'final assembly', 'S36', 'S37', 'S38', 'S39'],
    content:
      'Four trim stations (S36–S39) install interior components: dash panels, door cards, headliner, seat belts, and carpeting. Nominal cycle time is 35 seconds (sigma 4.2s), single vehicle. These stations run manual sensor profile — no automated instrumentation.\n\n' +
      'Trim stations have the highest cycle time variance on the line (sigma 4.2s), reflecting the range of manual skill involved. Ergonomic tooling and clear part presentation are critical. A poorly organized parts cart at any trim station regularly causes micro-stoppages that add up to 2–4 minutes of lost throughput per shift.\n\n' +
      'Trim defects are largely cosmetic but carry significant warranty cost: misaligned door cards, rattling panels, and stained headliners are among the top dealership warranty claims. Final inspection at S40–S41 catches about 70% of trim defects before the vehicle reaches S42.\n\n' +
      'Most common incidents: mechanical_jam (clip gun or torque tool), conveyor_misalignment (body tilt on trolley affecting door access), sensor_fault (manual scan tool connectivity). The lack of automated sensors makes Predictive Maintenance upgrades less effective here — focus on Reliability upgrades instead.',
    relatedArchetypes: ['trim'],
    relatedIncidentTypes: ['mechanical_jam', 'conveyor_misalignment', 'sensor_fault'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_inspection',
    section: 'manuals',
    title: 'Inspection Station Manual',
    tags: ['inspection', 'quality gate', 'audit', 'FPY', 'S12', 'S23', 'S24', 'S40', 'S41'],
    content:
      'Inspection stations (S12, S23–S24, S40–S41) are quality gates rather than production stations. They do not add parts to the vehicle; they evaluate it and assign a grade or quarantine flag. Nominal cycle time is 25 seconds (sigma 2.0s), single vehicle. Sensor profile is sparse — inspectors use handheld gauges and vision systems.\n\n' +
      'Each inspection station grades the vehicle on 15–20 checkpoints depending on zone. The grading logic: 0 defects = A, 1–2 minor = B, 3+ minor or any major = C, any structural or safety = quarantine/defective.\n\n' +
      'Inspection station throughput directly limits First Pass Yield (FPY) reporting. A congested inspector station masks upstream quality problems — if an inspector\'s anomaly score rises, it may indicate a rising defect rate upstream rather than an inspector fault.\n\n' +
      'Sensor_fault incidents at inspection stations (probe or vision camera failures) are especially costly because they can silently pass defective vehicles. These should be treated as critical priority and dispatched immediately.',
    relatedArchetypes: ['inspection'],
    relatedIncidentTypes: ['sensor_fault', 'calibration_drift'],
    unlockCondition: 'always',
  },

  {
    id: 'manual_final_test',
    section: 'manuals',
    title: 'Final Test Station Manual',
    tags: ['final test', 'dynamometer', 'EOL', 'end of line', 'S42', 'revenue'],
    content:
      'Station S42 is the End-of-Line (EOL) Final Test stand — the last station before a vehicle is released to the finished goods area and revenue is booked. Nominal cycle time is 46 seconds (sigma 3.6s) with capacity for 2 vehicles. Mid-tier sensors cover temperature.\n\n' +
      'The Final Test stand executes a 20-point electronic self-test, a brake efficiency check, an emissions sniff, and a headlight aim verification. Vehicles that fail any critical check are tagged defective and routed to rework, costing a $1,500 penalty and removing them from shift revenue.\n\n' +
      'S42 is the revenue gate for the entire factory. Any incident at S42 halts revenue booking for all vehicles in queue. This makes S42 the highest-priority station for incident response — a 10-minute outage at S42 during peak production can delay $30,000+ in revenue recognition.\n\n' +
      'Most common failures: sensor_fault (probe or actuator in test rig), electrical_fault (test stand controller), mechanical_jam (brake dynamometer). Keep S42 at high health and dispatch technicians here before any other station when capacity allows.',
    relatedArchetypes: ['final_test'],
    relatedIncidentTypes: ['sensor_fault', 'electrical_fault', 'mechanical_jam'],
    unlockCondition: 'always',
  },

  // ── INCIDENTS ────────────────────────────────────────────────

  {
    id: 'inc_conveyor',
    section: 'incidents',
    title: 'Conveyor Tension Deviation',
    tags: ['conveyor', 'tension', 'misalignment', 'body shop', 'chain', 'drive'],
    content:
      'Conveyor tension deviation is a common incident across the Body Shop (S01–S12) where chain-driven floor conveyors carry vehicle bodies between stations. The incident is classified as conveyor_misalignment in the system and typically costs $12,000 to resolve including downtime.\n\n' +
      'Causes include gradual chain stretch (normal aging), drive sprocket tooth wear, and sudden shock loads from body mis-docking. Cold temperature startup events place the highest instantaneous stress on the drive chain and are the most common trigger for acute tension deviation.\n\n' +
      'Symptoms appear as erratic conveyor speed (cycle time variance rises above 2×sigma), positional drift in body arrival at station fixtures, and elevated vibration in the chain return run. The vibration sensor at each welding station monitors conveyor vibration as a secondary channel.\n\n' +
      'If left unaddressed, tension deviation progresses to chain derailment — a critical mechanical_jam that halts the conveyor entirely. Acknowledge within 30 minutes to avoid escalation. The repair involves re-tensioning and shimming the drive assembly and takes approximately 25 minutes.',
    relatedIncidentTypes: ['conveyor_misalignment', 'mechanical_jam'],
    unlockCondition: 'on_first_incident',
  },

  {
    id: 'inc_electrical',
    section: 'incidents',
    title: 'Electrical Control Fault',
    tags: ['electrical fault', 'PLC', 'servo', 'drive', 'moisture', 'vibration', 'loose connections'],
    content:
      'Electrical control faults (electrical_fault) affect stations across all three zones and represent the second-most-common incident category. Typical resolution cost is $14,000, covering parts and labor for drive or controller replacement.\n\n' +
      'Root causes cluster into three categories: moisture ingress (most common in Paint Zone near wash stations S13–S15), mechanical vibration-induced loosening (most common in Body Shop near high-impact welding), and thermal cycling fatigue of solder joints in control cabinets (most common in curing oven vicinity).\n\n' +
      'Symptoms include erratic motion profiles (servo drive warning codes), unexpected emergency stops with no mechanical cause, and intermittent communication errors between station PLC and line MES. Motor current readings that spike then immediately normalize are a classic signature of a loose terminal.\n\n' +
      'Early detection via motor_current trending is effective — a 15% increase in peak motor current over baseline for 3+ consecutive cycles is the best predictor of imminent electrical fault. Sensor Frequency upgrades on electrical stations are especially valuable for catching this pattern.',
    relatedIncidentTypes: ['electrical_fault'],
    unlockCondition: 'on_first_incident',
  },

  {
    id: 'inc_mechanical',
    section: 'incidents',
    title: 'Mechanical Jam',
    tags: ['mechanical jam', 'jam', 'foreign object', 'seizure', 'critical', 'halt'],
    content:
      'Mechanical jam (mechanical_jam) is the highest-severity incident class, rated critical. Average resolution cost is $35,000 — three times that of a typical electrical fault — primarily because jams almost always require a full station shutdown and significant disassembly to clear.\n\n' +
      'Common causes: foreign object ingress into moving mechanisms (metal chips from welding, dropped fasteners), severe wear-induced seizure of bearings or slides, and conveyor chain derailment from unresolved tension deviation. The last cause is preventable: address conveyor tension incidents within their 30-minute window to avoid escalation.\n\n' +
      'Symptoms include sharp impulse spikes in vibration sensors followed by complete motion arrest, abnormally high motor current draw (the drive attempts to push through the obstruction), and an audible impact sound (noted by operators before the sensor triggers). Vibration spikes above 3× nominal are the clearest mechanical_jam signature.\n\n' +
      'Repair time for a critical mechanical_jam is 45–90 minutes depending on the station. During this time the station produces nothing and applies a $15/minute unacknowledged penalty. Dispatch your fastest technician immediately.',
    relatedIncidentTypes: ['mechanical_jam'],
    unlockCondition: 'on_first_incident',
  },

  {
    id: 'inc_sensor',
    section: 'incidents',
    title: 'Sensor Drift & Calibration',
    tags: ['sensor drift', 'calibration', 'temperature', 'aging', 'accuracy', 'false alarm'],
    content:
      'Sensor drift incidents (calibration_drift, sensor_fault) are the most common type across the entire line, particularly at temperature-sensitive stations in the Paint Zone. Repair costs typically range from $4,500 to $5,500 depending on severity and sensor type.\n\n' +
      'The primary cause is thermocouple and RTD aging in the curing ovens and pretreatment tanks, where sensors are exposed to thermal cycling. Temperature-driven expansion and contraction fatigue sensor connections, causing a gradual positive or negative bias. pH probes in the pretreatment baths also drift as reference junction potentials shift.\n\n' +
      'Sensor drift is insidious because a drifting sensor may still report plausible values while masking real process deviations. A temperature sensor that reads 2°C low will suppress legitimate overheating alarms. Watch for anomaly scores that plateau or drop while upstream quality metrics worsen — this pattern often indicates a masking sensor fault.\n\n' +
      'The Sensor Accuracy upgrade (L2: +25% earlier detection) is the single most cost-effective upgrade for drift-prone zones. At L3 it adds predictive alerts based on rate-of-change rather than threshold crossing.',
    relatedIncidentTypes: ['calibration_drift', 'sensor_fault'],
    unlockCondition: 'on_first_incident',
  },

  // ── TROUBLESHOOTING ──────────────────────────────────────────

  {
    id: 'trouble_paint',
    section: 'troubleshooting',
    title: 'Paint Zone Quality Issues',
    tags: ['paint', 'quality', 'orange peel', 'adhesion', 'humidity', 'temperature', 'troubleshooting'],
    content:
      'Paint Zone quality defects detected at inspection stations S23–S24 frequently originate upstream in the Body Shop rather than in the paint process itself. Before blaming paint parameters, check: (1) alignment deviation at S09–S11 that creates panel gaps affecting sealer coverage, (2) welding spatter on S01–S05 that was not cleaned before pretreatment.\n\n' +
      'Within the Paint Zone itself, the most common quality issues are orange-peel texture and adhesion spotting. Orange peel (rough texture resembling citrus skin) is caused by either bell bearing wear at S16–S19 producing uneven droplet size, or by air temperature above 25°C causing premature solvent flash. Adhesion spotting is almost always traceable to pretreatment bath chemistry (pH or phosphate concentration out of spec at S13–S15).\n\n' +
      'Temperature sensitivity is critical in this zone. The four paint booths and three curing ovens are all flagged env_sensitive. A 5°C ambient rise above nominal reduces first-pass yield by approximately 8% across the zone. If a heat wave event is active, reduce simulation speed and prioritize ovens.\n\n' +
      'Diagnostic sequence: check S17 health first (bottleneck), review pretreatment anomaly scores (S13–S15), audit curing temperature logs (S20–S22), then check paint booth vibration for bell bearing wear.',
    relatedIncidentTypes: ['batch_contamination', 'overheating', 'tool_wear'],
    unlockCondition: 'always',
  },

  {
    id: 'trouble_bottleneck',
    section: 'troubleshooting',
    title: 'Production Bottleneck Analysis',
    tags: ['bottleneck', 'throughput', 'S17', 'S26', 'cycle time', 'constraint', 'shadow bottleneck'],
    content:
      'Line A has two defined throughput constraints. The primary bottleneck is Paint Booth 2 (S17) with a cycle time of 58 seconds at single-vehicle capacity. All paint booths upstream and downstream run at 52 seconds with dual-vehicle capacity — S17 is the theoretical maximum throughput gate for the entire paint zone.\n\n' +
      'During normal operations S17 limits the line to approximately 62 vehicles per shift. If your shift target is above this, focus on upgrading S17\'s Production Speed — each speed upgrade level increases throughput by 10%/22%/38%, meaning L1 alone can add ~6 vehicles per shift. Reliability upgrades on S17 reduce the probability that an incident at this station destroys your shift target.\n\n' +
      'The shadow bottleneck is Torque Station 2 (S26) in Final Assembly, running at 38 seconds due to a complex multi-angle subframe fastening sequence. Under normal surge conditions S26 becomes the pacing station for the rear of the line. Watch for queue backlog at S25 and S27 — that is the signature of S26 becoming active constraint.\n\n' +
      'A common mistake is over-investing in upstream station upgrades before addressing S17. Any throughput gain upstream is capped by S17\'s output rate. Upgrade your bottleneck first, then propagate upgrades forward.',
    unlockCondition: 'always',
  },
];

// ── Search function ──────────────────────────────────────────

export function searchJournal(query: string, entries: JournalEntry[]): JournalEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return entries;
  return entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(q) ||
      entry.content.toLowerCase().includes(q) ||
      entry.tags.some((tag) => tag.toLowerCase().includes(q)),
  );
}
