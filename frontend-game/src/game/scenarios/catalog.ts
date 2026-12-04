// ============================================================
// AKIRIS: FACTORY RESCUE — Diagnostic Scenario Catalog
// 10 qualification scenarios + 2 disaster scenarios
// ============================================================

import type { DiagnosticScenario, DisasterScenario } from '../types/diagnostic';

// ── Scenario 1: Conveyor Slowdown ─────────────────────────────

const qs_01_conveyor_slowdown: DiagnosticScenario = {
  id: 'qs_01_conveyor_slowdown',
  qualificationNumber: 1,
  title: 'Conveyor Slowdown',
  subtitle: 'Body Zone — Station S05',
  description:
    'Station S05 is reporting reduced throughput. Vehicle movement has slowed and the drive motor is drawing higher current than normal. Investigate the cause before production falls below target.',
  seed: 1001,
  startingCapital: 50_000,
  durationMinutes: 480,

  primaryFaultStation: 'S05',
  affectedStations: ['S05'],

  fault: {
    type: 'conveyor_misalignment',
    severity: 'major',
    title: 'Belt Tension Mismatch',
    hiddenDescription:
      'The tension roller on conveyor S05 has seized due to lack of lubrication. This forces the drive motor to work against excess mechanical resistance, increasing current draw and causing lateral belt drift.',
    triggerAtMinute: 5,
  },

  stationOverrides: [
    { stationId: 'S05', health: 65, wear: 0.6, anomalyScore: 0.55 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S05',
      sensorName: 'motor_current',
      baseValue: 8,
      anomalousValue: 22,
      unit: 'A',
      anomalyType: 'drift',
      triggerAtMinute: 5,
      rampMinutes: 10,
    },
    {
      stationId: 'S05',
      sensorName: 'vibration',
      baseValue: 1.5,
      anomalousValue: 6.2,
      unit: 'mm/s',
      anomalyType: 'drift',
      triggerAtMinute: 5,
      rampMinutes: 10,
    },
  ],

  cctvObservations: [
    'Vehicle movement slowing below normal pace',
    'Conveyor belt vibrating laterally',
    'Drive motor housing visibly vibrating',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S05',
      title: 'Motor Current Elevated',
      description:
        'The S05 drive motor is drawing 22A — well above its normal operating range. Sustained overcurrent indicates significant mechanical resistance on the drive train.',
      anomalyValue: '22 A',
      normalRange: 'Normal: 4–18 A',
      supportsDiagnosis: ['diag_belt_tension'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S05',
      title: 'Belt Vibration Abnormal',
      description:
        'Vibration sensor on the conveyor frame reads 6.2 mm/s — nearly double the upper alarm threshold. This level of vibration is consistent with a seized or misaligned roller forcing belt oscillation.',
      anomalyValue: '6.2 mm/s',
      normalRange: 'Normal: 0.5–4.0 mm/s',
      supportsDiagnosis: ['diag_belt_tension'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S05',
      title: 'Lateral Belt Movement',
      description:
        'CCTV footage from S05 shows the conveyor belt drifting laterally under load, contacting the guide rail on one side. This is characteristic of an uneven tension distribution caused by a seized roller.',
      supportsDiagnosis: ['diag_belt_tension'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e04',
      type: 'history',
      stationId: 'S05',
      title: 'Last Maintenance 90 Days Ago',
      description:
        'Maintenance log shows S05 tension rollers were last inspected and lubricated 90 days ago. Manufacturer recommends lubrication every 60 days under production load. Overdue maintenance supports a seized roller diagnosis.',
      supportsDiagnosis: ['diag_belt_tension'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_belt_tension',
      label: 'Belt Tension Mismatch',
      description:
        'The tension roller has seized due to insufficient lubrication, forcing excess mechanical load onto the drive motor. The belt drifts laterally as it cannot track correctly over the seized roller.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03', 'e04'],
    },
    {
      id: 'diag_motor_fault',
      label: 'Motor Bearing Failure',
      description:
        'The drive motor bearings are degrading, increasing internal friction and causing the motor to draw more current while delivering less torque to the belt.',
      isCorrect: false,
      incorrectFeedback:
        'Motor bearing failure would show up as irregular current spikes and noise from the motor housing itself, not lateral belt drift. The vibration pattern and maintenance history point to the tension roller, not the motor.',
      supportingEvidenceIds: ['e01'],
    },
    {
      id: 'diag_load_excess',
      label: 'Overloaded Conveyor',
      description:
        'The vehicle batch weight is exceeding the conveyor design rating, causing the drive motor to work harder and the belt to slow down.',
      isCorrect: false,
      incorrectFeedback:
        'Production batch weights are within spec and unchanged. Overloading would not cause lateral belt drift. The lateral movement and maintenance log both indicate a mechanical issue with the roller, not load management.',
      supportingEvidenceIds: [],
    },
  ],

  interventionOptions: [
    {
      id: 'int_lubricate_roller',
      label: 'Inspect and Lubricate Tension Roller',
      description:
        'Bring the conveyor to a brief stop, inspect the tension roller for seizure, apply lubricant, and manually free the roller if necessary. Confirm belt tracking returns to normal before restarting.',
      durationMinutes: 15,
      estimatedCost: 800,
      requiresMechanic: true,
      isCorrect: true,
    },
    {
      id: 'int_replace_motor',
      label: 'Replace Drive Motor',
      description:
        'Remove and replace the entire S05 drive motor assembly with a new unit. This requires a full conveyor shutdown and motor alignment procedure.',
      durationMinutes: 45,
      estimatedCost: 4200,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 5,
        additionalCost: 0,
        message:
          'Motor replacement completed but the belt drift and elevated vibration persist. The motor was not the root cause — the tension roller is still seized. Additional investigation required.',
      },
    },
    {
      id: 'int_reduce_load',
      label: 'Reduce Batch Load',
      description:
        'Reduce the number of vehicles per batch on the S05 conveyor to lower the mechanical load on the drive system.',
      durationMinutes: 5,
      estimatedCost: 0,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Reducing batch load slightly reduced motor current but did not resolve the lateral belt drift or vibration. The root cause — the seized tension roller — remains unaddressed and will cause the belt to fail.',
      },
    },
  ],

  journalHints: ['conveyor_maintenance', 'belt_tracking'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 30_000,
  },

  successMessage:
    'Excellent work. You correctly identified the seized tension roller as the root cause and resolved it with minimal downtime. Conveyor S05 is back to full speed.',
  failureMessage:
    'The conveyor belt failed completely due to unresolved tension roller seizure. Production at S05 halted for the remainder of the shift.',
};

// ── Scenario 2: Welding Failure ───────────────────────────────

const qs_02_welding_failure: DiagnosticScenario = {
  id: 'qs_02_welding_failure',
  qualificationNumber: 2,
  title: 'Welding Quality Failure',
  subtitle: 'Body Zone — Station S08',
  description:
    'Station S08 welding quality has degraded sharply. Vehicles are exiting with incomplete weld beads and QC is flagging defects. Current and temperature sensors are showing abnormal readings. Identify the fault before defective vehicles reach final assembly.',
  seed: 1002,
  startingCapital: 55_000,
  durationMinutes: 480,

  primaryFaultStation: 'S08',
  affectedStations: ['S08'],

  fault: {
    type: 'tool_wear',
    severity: 'critical',
    title: 'Welding Electrode Wear',
    hiddenDescription:
      'The welding electrode at S08 has exceeded its rated service life at 94% wear. The electrode tip has eroded, widening the arc gap and causing irregular current draw, excessive heat, and inconsistent weld penetration.',
    triggerAtMinute: 3,
  },

  stationOverrides: [
    { stationId: 'S08', health: 50, wear: 0.75, anomalyScore: 0.72 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S08',
      sensorName: 'motor_current',
      baseValue: 12,
      anomalousValue: 28,
      unit: 'A',
      anomalyType: 'spike',
      triggerAtMinute: 3,
      rampMinutes: 0,
    },
    {
      stationId: 'S08',
      sensorName: 'temperature',
      baseValue: 55,
      anomalousValue: 72,
      unit: '°C',
      anomalyType: 'drift',
      triggerAtMinute: 3,
      rampMinutes: 5,
    },
  ],

  cctvObservations: [
    'Weld sparks uneven and intermittent',
    'Visible black smoke from weld joint',
    'Weld bead incomplete on port side of vehicle body',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S08',
      title: 'Current Spike Pattern',
      description:
        'The welding current sensor shows irregular spikes reaching 28A — well above the normal 4–18A operating range. The irregular spike pattern (rather than a steady elevation) is characteristic of an eroded electrode tip causing an unstable arc.',
      anomalyValue: '28 A (irregular spikes)',
      normalRange: 'Normal: 4–18 A',
      supportsDiagnosis: ['diag_electrode'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S08',
      title: 'Temperature Elevation',
      description:
        'Station temperature has risen to 72°C, above the 55°C normal maximum. Excess heat is generated when the arc is unstable, as energy dissipates into the surrounding area rather than into the weld joint.',
      anomalyValue: '72 °C',
      normalRange: 'Normal: 20–55 °C',
      supportsDiagnosis: ['diag_electrode'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S08',
      title: 'Irregular Spark Pattern',
      description:
        'CCTV footage shows the welding arc is uneven, with sparks scattering in an irregular fan pattern rather than the tight, focused arc of a healthy electrode. The arc intermittently extinguishes and re-ignites.',
      supportsDiagnosis: ['diag_electrode'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e04',
      type: 'inspection',
      stationId: 'S08',
      title: 'Electrode Wear Indicator',
      description:
        'Physical inspection of the welding electrode shows the wear indicator at 94%. The electrode tip is visibly eroded and pitted. Manufacturer service life limit is 90%; this electrode is past replacement threshold.',
      anomalyValue: '94% wear',
      normalRange: 'Replace at: 90% wear',
      supportsDiagnosis: ['diag_electrode'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_electrode',
      label: 'Electrode Wear',
      description:
        'The welding electrode has exceeded its service life. The eroded tip creates an unstable arc gap, causing irregular current draw, excessive heat, incomplete weld penetration, and black smoke from incomplete fusion.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03', 'e04'],
    },
    {
      id: 'diag_power_supply',
      label: 'Power Supply Fault',
      description:
        'Voltage instability from the electrical substation is causing irregular power delivery to the welding system, resulting in arc instability and inconsistent weld quality.',
      isCorrect: false,
      incorrectFeedback:
        'Power supply voltage logs show no anomalies at the substation level. The irregularity is confined to S08 only — a substation fault would affect multiple stations on the same supply circuit. The electrode wear indicator is the defining evidence.',
      supportingEvidenceIds: ['e01'],
    },
    {
      id: 'diag_coolant',
      label: 'Coolant System Failure',
      description:
        'The welding torch cooling system has a blocked coolant line, causing the torch to overheat and produce inconsistent weld quality.',
      isCorrect: false,
      incorrectFeedback:
        'Coolant flow sensors show normal circulation. Coolant failure would cause steady temperature rise, not the irregular current spike pattern observed. The electrode wear indicator at 94% is the primary cause.',
      supportingEvidenceIds: ['e02'],
    },
  ],

  interventionOptions: [
    {
      id: 'int_replace_electrode',
      label: 'Replace Welding Electrode',
      description:
        'Remove the worn electrode, install a new electrode from stock, perform tip alignment procedure, and run a test weld sequence to verify arc stability before returning S08 to production.',
      durationMinutes: 20,
      estimatedCost: 1200,
      requiresMechanic: true,
      isCorrect: true,
    },
    {
      id: 'int_inspect_power',
      label: 'Inspect Power Supply',
      description:
        'Dispatch an electrician to inspect the power supply circuits and substation feed for S08, including voltage stability testing and connection checks.',
      durationMinutes: 30,
      estimatedCost: 600,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Power supply inspection found no faults. Time was lost and S08 continues to produce defective welds. The electrode wear was the actual cause.',
      },
    },
    {
      id: 'int_flush_coolant',
      label: 'Flush Coolant System',
      description:
        'Shut down S08, flush the welding torch coolant circuit, and inspect the coolant lines for blockages or leaks.',
      durationMinutes: 25,
      estimatedCost: 900,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Coolant flush completed — coolant system was functioning normally. Defective welds continue. The electrode wear was the actual cause.',
      },
    },
  ],

  journalHints: ['welding_electrode_life', 'arc_stability'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 30_000,
  },

  successMessage:
    'Electrode replaced successfully. Weld quality at S08 has returned to spec. Defect rate dropping to normal levels.',
  failureMessage:
    'Continued operation with a worn electrode caused extensive weld failures. A large batch required quarantine and rework, significantly impacting production and finances.',
};

// ── Scenario 3: Paint Inconsistency ──────────────────────────

const qs_03_paint_inconsistency: DiagnosticScenario = {
  id: 'qs_03_paint_inconsistency',
  qualificationNumber: 3,
  title: 'Paint Coverage Failure',
  subtitle: 'Paint Zone — Station S17',
  description:
    'Station S17 is producing vehicles with uneven paint coverage. QC has flagged dry patches on roof panels. Nozzle pressure and flow sensors are showing anomalies on one of the spray heads. Identify and correct the fault.',
  seed: 1003,
  startingCapital: 60_000,
  durationMinutes: 480,

  primaryFaultStation: 'S17',
  affectedStations: ['S17'],

  fault: {
    type: 'batch_contamination',
    severity: 'major',
    title: 'Spray Nozzle Blockage',
    hiddenDescription:
      'Spray nozzle #3 on station S17 is partially blocked by dried paint residue that built up during the previous shift. The blockage restricts flow, reduces spray pressure, and creates an uneven fan pattern that leaves dry patches.',
    triggerAtMinute: 4,
  },

  stationOverrides: [
    { stationId: 'S17', health: 70, wear: 0.45, anomalyScore: 0.5 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S17',
      sensorName: 'nozzle_3_pressure',
      baseValue: 3.2,
      anomalousValue: 1.8,
      unit: 'bar',
      anomalyType: 'drop',
      triggerAtMinute: 4,
      rampMinutes: 0,
    },
    {
      stationId: 'S17',
      sensorName: 'nozzle_3_flow',
      baseValue: 2.4,
      anomalousValue: 0.9,
      unit: 'L/min',
      anomalyType: 'drop',
      triggerAtMinute: 4,
      rampMinutes: 0,
    },
  ],

  cctvObservations: [
    'Uneven paint pattern on vehicle roof panel',
    'Nozzle #3 producing intermittent spray with visible dry gaps',
    'Vehicle exiting paint booth with visible dry patches on roof',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S17',
      title: 'Pressure Drop — Nozzle 3',
      description:
        'Nozzle 3 pressure sensor reads 1.8 bar — significantly below the normal operating range. The other three nozzles are reading normal pressure (2.9–3.1 bar), confirming the issue is isolated to nozzle 3.',
      anomalyValue: '1.8 bar',
      normalRange: 'Normal: 2.8–3.5 bar',
      supportsDiagnosis: ['diag_nozzle'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S17',
      title: 'Flow Rate Reduced',
      description:
        'The flow rate through nozzle 3 has dropped to 0.9 L/min — roughly one-third of normal flow. Reduced flow with reduced pressure, isolated to a single nozzle, is a classic blockage signature.',
      anomalyValue: '0.9 L/min',
      normalRange: 'Normal: 2.0–2.8 L/min',
      supportsDiagnosis: ['diag_nozzle'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S17',
      title: 'Intermittent Spray Pattern',
      description:
        'CCTV from inside the paint booth shows nozzle 3 producing an irregular, interrupted spray fan. Instead of the uniform wide-angle pattern, the spray is uneven with dead zones corresponding to blockage points in the nozzle orifice.',
      supportsDiagnosis: ['diag_nozzle'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e04',
      type: 'history',
      stationId: 'S17',
      title: 'Paint Supply Within Specification',
      description:
        'Paint viscosity measurements from this morning show 42 cP — within the 38–48 cP operating range. Paint tank level is 78%. The supply system is not the cause; the problem is downstream at the nozzle.',
      supportsDiagnosis: [],
      discoveredAt: null,
      isKeyEvidence: false,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_nozzle',
      label: 'Nozzle Blockage',
      description:
        'Spray nozzle #3 is partially blocked by dried paint residue from the previous shift. The partial obstruction restricts both pressure and flow, producing an irregular spray fan and dry patches on painted surfaces.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03'],
    },
    {
      id: 'diag_pump',
      label: 'Paint Pump Failure',
      description:
        'The paint supply pump is losing pressure output due to internal wear, causing reduced pressure across all spray nozzles.',
      isCorrect: false,
      incorrectFeedback:
        'Paint pump failure would cause reduced pressure at ALL nozzles, not just nozzle 3. Nozzles 1, 2, and 4 are reading normal pressure (2.9–3.1 bar). The fault is isolated to nozzle 3.',
      supportingEvidenceIds: [],
    },
    {
      id: 'diag_viscosity',
      label: 'Paint Viscosity Too High',
      description:
        'A temperature drop in the paint supply has increased paint viscosity, making it too thick to spray correctly through the nozzles.',
      isCorrect: false,
      incorrectFeedback:
        'Paint viscosity measurements from this morning are within specification at 42 cP. Viscosity issues would affect all nozzles equally, not just nozzle 3.',
      supportingEvidenceIds: [],
    },
  ],

  interventionOptions: [
    {
      id: 'int_clean_nozzle',
      label: 'Clean Spray Nozzle #3',
      description:
        'Remove nozzle 3, soak in solvent to dissolve dried paint residue, flush the orifice with compressed air, and reinstall. Run a test spray pattern before returning S17 to production.',
      durationMinutes: 10,
      estimatedCost: 400,
      requiresMechanic: false,
      isCorrect: true,
    },
    {
      id: 'int_replace_pump',
      label: 'Replace Paint Pump',
      description:
        'Remove the existing paint supply pump and install a replacement unit. Requires draining the paint supply lines and full pressure testing.',
      durationMinutes: 60,
      estimatedCost: 5500,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Pump replacement completed at significant cost and downtime, but nozzle 3 spray pattern is still defective. The pump was functioning correctly — the blockage in nozzle 3 is the root cause.',
      },
    },
    {
      id: 'int_adjust_temp',
      label: 'Adjust Paint Temperature',
      description:
        'Increase the paint supply temperature to lower viscosity and improve flow through the spray system.',
      durationMinutes: 15,
      estimatedCost: 300,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Paint temperature adjustment made no difference — nozzle 3 spray pattern remains defective. Paint viscosity was already in spec; the problem is the blocked nozzle orifice.',
      },
    },
  ],

  journalHints: ['spray_nozzle_maintenance', 'paint_system'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 35_000,
  },

  successMessage:
    'Nozzle 3 cleaned and reinstalled. Paint coverage at S17 is back to uniform quality. QC defect flags cleared.',
  failureMessage:
    'Nozzle 3 remained blocked and continued producing defective paint coverage. A batch of vehicles required full repaint, causing significant cost and schedule overrun.',
};

// ── Scenario 4: Engine Fitting Error ─────────────────────────

const qs_04_engine_fitting: DiagnosticScenario = {
  id: 'qs_04_engine_fitting',
  qualificationNumber: 4,
  title: 'Engine Alignment Deviation',
  subtitle: 'Final Zone — Station S31',
  description:
    'Station S31 engine fitting is reporting elevated torque readings and extended cycle times. CCTV shows engines mounting at a slight angle. Identify whether this is a tooling, sensor, or component issue before misaligned engines reach quality inspection.',
  seed: 1004,
  startingCapital: 65_000,
  durationMinutes: 480,

  primaryFaultStation: 'S31',
  affectedStations: ['S31'],

  fault: {
    type: 'calibration_drift',
    severity: 'major',
    title: 'Alignment Jig Calibration Drift',
    hiddenDescription:
      'The engine positioning jig at S31 has mechanically drifted 2° from its calibrated position. Every engine fitted using this jig is systematically misaligned, causing the fastening torque wrench to exceed spec as it attempts to compensate for the angular offset.',
    triggerAtMinute: 6,
  },

  stationOverrides: [
    { stationId: 'S31', health: 72, wear: 0.4, anomalyScore: 0.45 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S31',
      sensorName: 'torque',
      baseValue: 45,
      anomalousValue: 82,
      unit: 'Nm',
      anomalyType: 'drift',
      triggerAtMinute: 6,
      rampMinutes: 3,
    },
    {
      stationId: 'S31',
      sensorName: 'cycle_time',
      baseValue: 100,
      anomalousValue: 115,
      unit: '%',
      anomalyType: 'drift',
      triggerAtMinute: 6,
      rampMinutes: 3,
    },
  ],

  cctvObservations: [
    'Engine mounting at slight angle — 2° deviation visible from overhead camera',
    'Fastener torque wrench auto-retracting before full seating',
    'Manual worker intervention visible on multiple vehicles',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S31',
      title: 'Torque Reading Elevated',
      description:
        'The torque sensor at S31 is reading 82 Nm — just above the upper spec limit of 80 Nm. The elevation is systematic across every engine fitted, not random, suggesting a consistent mechanical offset rather than a faulty sensor.',
      anomalyValue: '82 Nm',
      normalRange: 'Spec: 20–80 Nm',
      supportsDiagnosis: ['diag_jig_cal'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S31',
      title: 'Cycle Time Extended',
      description:
        'Station cycle time is running 15% above nominal. Workers are spending additional time manually adjusting engine position before fastening can proceed, indicating a consistent positioning error.',
      anomalyValue: '+15% above nominal',
      normalRange: 'Normal: ±5%',
      supportsDiagnosis: ['diag_jig_cal'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S31',
      title: 'Engine Angle Deviation',
      description:
        'Overhead CCTV at S31 shows a consistent 2° angular deviation in engine mounting across all vehicles. The deviation is systematic and in the same direction, confirming a jig alignment problem rather than random variation.',
      supportsDiagnosis: ['diag_jig_cal'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e04',
      type: 'history',
      stationId: 'S31',
      title: 'Jig Last Calibrated 45 Days Ago',
      description:
        'Maintenance records show the S31 alignment jig was last calibrated 45 days ago. Standard interval is 30 days. The jig has also been in heavy use this quarter with no reported impacts or incidents that would cause sudden misalignment.',
      supportsDiagnosis: ['diag_jig_cal'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_jig_cal',
      label: 'Alignment Jig Calibration Drift',
      description:
        'The engine positioning jig has drifted 2° from its calibrated position through accumulated wear and use. Every engine fitted with this jig is systematically offset, causing high torque readings and extended cycle times as workers compensate.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03', 'e04'],
    },
    {
      id: 'diag_engine_spec',
      label: 'Engine Dimension Out of Spec',
      description:
        'The incoming engine batch has a manufacturing deviation causing the engines to be dimensionally out of specification, making correct fitting impossible with the current jig setting.',
      isCorrect: false,
      incorrectFeedback:
        'Engine batch dimensional inspection shows all engines are within manufacturing tolerance. The 2° misalignment observed is consistent across all vehicles and in the same direction — a component deviation would be random in distribution.',
      supportingEvidenceIds: [],
    },
    {
      id: 'diag_torque_sensor',
      label: 'Torque Sensor Fault',
      description:
        'The torque sensor is reading incorrectly. Actual torque is within specification but the sensor is reporting falsely elevated values.',
      isCorrect: false,
      incorrectFeedback:
        'If the torque sensor were faulty, actual engine alignment would still be correct. CCTV clearly shows physical 2° angular deviation in every engine fitted. Workers are also experiencing the effect directly — the problem is real, not a sensor artifact.',
      supportingEvidenceIds: ['e01'],
    },
  ],

  interventionOptions: [
    {
      id: 'int_recal_jig',
      label: 'Recalibrate Alignment Jig',
      description:
        'Take S31 offline, perform a full alignment jig calibration using the reference gauge set, verify zero-offset position, and lock the jig. Run test fit on a reference engine before returning to production.',
      durationMinutes: 25,
      estimatedCost: 1500,
      requiresMechanic: true,
      isCorrect: true,
    },
    {
      id: 'int_manual_adjust',
      label: 'Manual Engine Adjustment Per Unit',
      description:
        'Add a manual verification step for each engine — workers check and adjust alignment before fastening. Avoids downtime but adds time per vehicle.',
      durationMinutes: 5,
      estimatedCost: 200,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 1500,
        message:
          'Manual adjustment keeps production moving but adds 5 minutes per vehicle — cumulative delay significantly impacts throughput. The jig calibration drift remains and workers are continually compensating for it.',
      },
    },
    {
      id: 'int_replace_sensor',
      label: 'Replace Torque Sensor',
      description:
        'Remove and replace the torque measurement sensor at S31 with a calibrated replacement unit.',
      durationMinutes: 20,
      estimatedCost: 800,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'New torque sensor installed but reads the same elevated values — because the actual torque IS elevated due to the jig misalignment. The root cause is not the sensor.',
      },
    },
  ],

  journalHints: ['jig_calibration', 'alignment_procedure'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 40_000,
  },

  successMessage:
    'Alignment jig recalibrated to zero offset. Engine fitting at S31 is back within spec. Torque readings normal, cycle time restored.',
  failureMessage:
    'Continued operation with a drifted alignment jig resulted in a large batch of misaligned engines. Extensive rework required at final inspection.',
};

// ── Scenario 5: Motor Overheating ─────────────────────────────

const qs_05_motor_overheat: DiagnosticScenario = {
  id: 'qs_05_motor_overheat',
  qualificationNumber: 5,
  title: 'Conveyor Motor Overheating',
  subtitle: 'Body Zone — Station S12',
  description:
    'Station S12 is showing critically elevated motor temperature. Temperature warning lights have activated and the motor casing is showing visible discoloration. Identify the cause of the thermal event before the motor fails completely.',
  seed: 1005,
  startingCapital: 70_000,
  durationMinutes: 480,

  primaryFaultStation: 'S12',
  affectedStations: ['S12'],

  fault: {
    type: 'overheating',
    severity: 'critical',
    title: 'Cooling Fan Failure',
    hiddenDescription:
      'The cooling fan motor at S12 has seized, stopping all forced air cooling of the drive motor. Without the fan, motor temperature has risen rapidly to critical levels. The fan belt is intact but the fan motor shaft itself is locked.',
    triggerAtMinute: 2,
  },

  stationOverrides: [
    { stationId: 'S12', health: 40, wear: 0.7, anomalyScore: 0.85 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S12',
      sensorName: 'temperature',
      baseValue: 42,
      anomalousValue: 118,
      unit: '°C',
      anomalyType: 'drift',
      triggerAtMinute: 2,
      rampMinutes: 8,
    },
    {
      stationId: 'S12',
      sensorName: 'fan_rpm',
      baseValue: 1200,
      anomalousValue: 0,
      unit: 'RPM',
      anomalyType: 'zero',
      triggerAtMinute: 2,
      rampMinutes: 0,
    },
  ],

  cctvObservations: [
    'Heat shimmer visible above drive motor housing',
    'Temperature warning lights active on station control panel',
    'Motor casing showing thermal discoloration (blue-gold tinting)',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S12',
      title: 'Temperature Critical',
      description:
        'Motor temperature sensor reads 118°C — well above the critical threshold of 85°C. At this temperature, motor winding insulation begins to degrade. Without immediate intervention, permanent motor damage is likely within minutes.',
      anomalyValue: '118 °C',
      normalRange: 'Max safe: 85 °C',
      supportsDiagnosis: ['diag_fan'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S12',
      title: 'Fan RPM = Zero',
      description:
        'The cooling fan RPM sensor reads zero. The fan is completely stopped. Without forced air cooling, the motor is relying only on passive convection — entirely insufficient at current load levels.',
      anomalyValue: '0 RPM',
      normalRange: 'Normal: 1000–1400 RPM',
      supportsDiagnosis: ['diag_fan'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S12',
      title: 'Heat Shimmer Over Motor',
      description:
        'CCTV shows visible thermal distortion (heat shimmer) rising from the motor housing. This is consistent with a motor surface temperature significantly above 100°C and confirms the sensor reading.',
      supportsDiagnosis: ['diag_fan'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e04',
      type: 'inspection',
      stationId: 'S12',
      title: 'Fan Belt Intact, Motor Shaft Seized',
      description:
        'Physical inspection confirms the fan drive belt is intact and undamaged. However, the cooling fan motor shaft is completely seized — it cannot be rotated by hand. The fan motor has failed mechanically, not the belt.',
      supportsDiagnosis: ['diag_fan'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_fan',
      label: 'Cooling Fan Failure',
      description:
        'The cooling fan motor shaft has seized, stopping forced air cooling entirely. Without the fan, motor temperature has risen to critical levels. The drive belt is intact — the failure is in the fan motor itself.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03', 'e04'],
    },
    {
      id: 'diag_ambient',
      label: 'Ambient Temperature Rise',
      description:
        'The factory HVAC system has failed in the body zone, causing ambient temperature to rise and the motor to run hotter than normal.',
      isCorrect: false,
      incorrectFeedback:
        'Other stations in the body zone are running at normal temperatures. If HVAC had failed, all stations in the zone would show elevated temperatures. The issue is specific to S12, and the fan RPM reading of zero is the definitive indicator.',
      supportingEvidenceIds: [],
    },
    {
      id: 'diag_overload',
      label: 'Motor Overload',
      description:
        'The drive motor is drawing excess current due to increased mechanical resistance — perhaps from a belt or roller issue — causing thermal runaway.',
      isCorrect: false,
      incorrectFeedback:
        'Motor current readings are within normal range — the motor is not overloaded. The fan RPM sensor reading zero is the key evidence. Temperature rise without overcurrent is the signature of lost cooling, not overload.',
      supportingEvidenceIds: ['e01'],
    },
  ],

  interventionOptions: [
    {
      id: 'int_replace_fan',
      label: 'Replace Cooling Fan Motor',
      description:
        'Emergency stop S12 to prevent further motor damage. Replace the seized cooling fan motor with a spare unit. Allow drive motor to cool before restart, then run temperature monitoring for 30 minutes post-restart.',
      durationMinutes: 30,
      estimatedCost: 1800,
      requiresMechanic: true,
      isCorrect: true,
    },
    {
      id: 'int_emergency_stop',
      label: 'Emergency Stop + Air Cooling',
      description:
        'Shut down S12 immediately and direct portable air cooling fans at the motor housing. Allow natural cooling to bring temperature below threshold before restart.',
      durationMinutes: 60,
      estimatedCost: 0,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: -10,
        additionalCost: 0,
        message:
          'Motor cooled down and station restarted — but without replacing the failed cooling fan, temperature begins rising again within minutes. The underlying cause has not been fixed.',
      },
    },
    {
      id: 'int_reduce_speed',
      label: 'Reduce Conveyor Speed 50%',
      description:
        'Reduce S12 conveyor speed by 50% to lower motor load and heat generation.',
      durationMinutes: 5,
      estimatedCost: 0,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: -15,
        additionalCost: 0,
        message:
          'Speed reduction slows temperature rise slightly but cannot compensate for zero cooling airflow. Motor temperature continues to increase toward failure threshold.',
      },
    },
  ],

  journalHints: ['motor_cooling', 'thermal_management'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 40_000,
  },

  successMessage:
    'Cooling fan replaced and motor temperature returned to normal range. S12 running at full capacity with no recurrence.',
  failureMessage:
    'The drive motor overheated beyond recovery threshold and seized. Full motor replacement required, causing extended downtime and significant production loss.',
};

// ── Scenario 6: Sensor Malfunction ───────────────────────────

const qs_06_sensor_malfunction: DiagnosticScenario = {
  id: 'qs_06_sensor_malfunction',
  qualificationNumber: 6,
  title: 'False Temperature Alarm',
  subtitle: 'Paint Zone — Station S22',
  description:
    'Station S22 curing oven has triggered an over-temperature alarm at 195°C. The alarm system is flagging an emergency shutdown. However, the oven appears normal on CCTV and vehicles are exiting with correct cure quality. Investigate before making a costly decision.',
  seed: 1006,
  startingCapital: 65_000,
  durationMinutes: 480,

  primaryFaultStation: 'S22',
  affectedStations: ['S22'],

  fault: {
    type: 'sensor_fault',
    severity: 'minor',
    title: 'Temperature Sensor Calibration Drift',
    hiddenDescription:
      'The primary temperature sensor in the S22 curing oven has developed a +35°C offset due to calibration drift. The actual oven temperature is 162°C — within spec — but the sensor is reporting 195°C. The oven itself is functioning correctly.',
    triggerAtMinute: 8,
  },

  stationOverrides: [
    { stationId: 'S22', health: 90, wear: 0.2, anomalyScore: 0.3 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S22',
      sensorName: 'temperature',
      baseValue: 162,
      anomalousValue: 195,
      unit: '°C',
      anomalyType: 'drift',
      triggerAtMinute: 8,
      rampMinutes: 2,
    },
  ],

  cctvObservations: [
    'Curing oven exterior appears normal — no visible heat damage or discoloration',
    'Panel status lights green except for temperature warning indicator',
    'Previous vehicle batch exiting with correct gloss finish (indicating proper cure)',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S22',
      title: 'Temperature Over Limit',
      description:
        'Primary temperature sensor reports 195°C — 15°C above the maximum allowable 180°C. This reading alone would normally require immediate shutdown. However, consider whether other evidence supports or contradicts a genuine overtemperature event.',
      anomalyValue: '195 °C',
      normalRange: 'Spec max: 180 °C',
      supportsDiagnosis: ['diag_sensor_cal', 'diag_real_overheat'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'cctv',
      stationId: 'S22',
      title: 'Oven Exterior Normal Appearance',
      description:
        'CCTV inspection of the oven exterior shows no thermal distortion, no heat shimmer, no discoloration of the insulation panels, and no visible signs of extreme heat. At 195°C, some external signs would typically be visible on the oven casing.',
      supportsDiagnosis: ['diag_sensor_cal'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e03',
      type: 'history',
      stationId: 'S22',
      title: 'Last Three Vehicles Correctly Cured',
      description:
        'QC records show the last three vehicle bodies through S22 passed paint cure verification — correct gloss, hardness, and adhesion. At 195°C, paint would be over-cured with visible crazing or color shift. Normal cure quality confirms the actual temperature is within spec.',
      supportsDiagnosis: ['diag_sensor_cal'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e04',
      type: 'inspection',
      stationId: 'S22',
      title: 'Reference Thermometer Reading',
      description:
        'A calibrated reference thermometer placed inside the oven reads 162°C — well within the 140–180°C operating spec. The 33°C discrepancy between the reference thermometer and the installed sensor confirms the sensor has an offset error of approximately +33°C.',
      anomalyValue: 'Reference: 162 °C vs sensor: 195 °C',
      normalRange: 'Operating spec: 140–180 °C',
      supportsDiagnosis: ['diag_sensor_cal'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_sensor_cal',
      label: 'Sensor Calibration Drift',
      description:
        'The installed temperature sensor has developed a +35°C calibration offset. The actual oven temperature is 162°C — within specification. The sensor is reporting a false over-temperature alarm. No thermal event is occurring.',
      isCorrect: true,
      supportingEvidenceIds: ['e02', 'e03', 'e04'],
    },
    {
      id: 'diag_real_overheat',
      label: 'Actual Overheating',
      description:
        'The oven heating element is stuck in the open position, causing the oven temperature to genuinely rise above specification. The sensor reading is accurate.',
      isCorrect: false,
      incorrectFeedback:
        'If the oven were genuinely at 195°C, vehicles would be over-cured with visible paint crazing or color changes. QC results show correctly cured paint. The reference thermometer reading of 162°C confirms the actual temperature is within spec.',
      supportingEvidenceIds: ['e01'],
    },
    {
      id: 'diag_heater',
      label: 'Heating Element Cycling Fault',
      description:
        'A heating element is cycling incorrectly, causing brief temperature spikes that the sensor is capturing.',
      isCorrect: false,
      incorrectFeedback:
        'Temperature cycling faults would show up as intermittent spikes, not a steady elevated reading. The sensor has shown a consistent +35°C offset since the alarm started. The reference thermometer reading definitively rules out a real oven temperature issue.',
      supportingEvidenceIds: [],
    },
  ],

  interventionOptions: [
    {
      id: 'int_recal_sensor',
      label: 'Recalibrate Temperature Sensor',
      description:
        'Using the reference thermometer reading, adjust the sensor calibration offset to correct the +35°C drift. Verify the corrected reading matches the reference instrument before clearing the alarm.',
      durationMinutes: 10,
      estimatedCost: 300,
      requiresMechanic: false,
      isCorrect: true,
    },
    {
      id: 'int_emergency_stop_oven',
      label: 'Emergency Stop Oven',
      description:
        'Immediately shut down the S22 curing oven, isolate the heating elements, and allow it to cool before investigation.',
      durationMinutes: 45,
      estimatedCost: 0,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 2000,
        message:
          'Oven shut down unnecessarily. 45 minutes of downtime caused a significant paint zone backlog. When the oven was restarted, the same alarm appeared — confirming the sensor was the problem, not the oven.',
      },
    },
    {
      id: 'int_replace_element',
      label: 'Replace Heating Element',
      description:
        'Take the oven offline, cool it fully, and replace the heating element assuming it is causing temperature instability.',
      durationMinutes: 90,
      estimatedCost: 3200,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Heating element replaced after 90 minutes of downtime and $3,200 spent. Sensor continues to read 195°C after restart — the heating element was not the cause.',
      },
    },
  ],

  journalHints: ['sensor_calibration', 'curing_oven_specs'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 40_000,
  },

  successMessage:
    'Sensor recalibrated. Oven temperature now reading correctly at 163°C. False alarm cleared with minimal downtime and no unnecessary expenditure.',
  failureMessage:
    'An unnecessary oven shutdown or component replacement caused significant downtime and cost. The sensor was always the problem.',
};

// ── Scenario 7: Wheel Assembly Defect ────────────────────────

const qs_07_wheel_defect: DiagnosticScenario = {
  id: 'qs_07_wheel_defect',
  qualificationNumber: 7,
  title: 'Wheel Balancing Failure',
  subtitle: 'Final Zone — Station S36',
  description:
    'Station S36 wheel balancing is flagging failures on a significant percentage of vehicles. Post-assembly vibration is elevated and the balancing machine itself is showing an OUT status indicator. Some vehicles are being directed to the rework lane. Find the root cause.',
  seed: 1007,
  startingCapital: 70_000,
  durationMinutes: 480,

  primaryFaultStation: 'S36',
  affectedStations: ['S36'],

  fault: {
    type: 'calibration_drift',
    severity: 'major',
    title: 'Wheel Balancer Impact Damage',
    hiddenDescription:
      'A forklift struck the wheel balancing machine at S36 three days ago during a materials movement. The impact misaligned the balancing head by approximately 2mm, causing the machine to report incorrect imbalance values and direct wheel weight placement incorrectly.',
    triggerAtMinute: 5,
  },

  stationOverrides: [
    { stationId: 'S36', health: 68, wear: 0.5, anomalyScore: 0.6 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S36',
      sensorName: 'vibration',
      baseValue: 0.8,
      anomalousValue: 3.9,
      unit: 'mm/s',
      anomalyType: 'drift',
      triggerAtMinute: 5,
      rampMinutes: 0,
    },
  ],

  cctvObservations: [
    'Wheel wobble visible at approximately 20% above normal amplitude during post-fit check',
    'Balancing machine indicator displaying OUT status after each cycle',
    'Some vehicles being directed to rework lane by quality controller',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S36',
      title: 'Post-Assembly Vibration High',
      description:
        'Post-assembly vibration measurement at S36 reads 3.9 mm/s — significantly above the acceptable maximum of 1.5 mm/s. The elevation is consistent across vehicles, suggesting a systematic rather than random cause.',
      anomalyValue: '3.9 mm/s',
      normalRange: 'Normal: 0.5–1.5 mm/s',
      supportsDiagnosis: ['diag_balancer_cal'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'cctv',
      stationId: 'S36',
      title: "Balancing Machine 'OUT' Indicator",
      description:
        "The wheel balancing machine's built-in self-diagnostic display is showing an OUT status after each balancing cycle. This indicator activates when the machine's internal calibration check detects a discrepancy between expected and measured balance parameters — it is self-reporting a calibration fault.",
      supportsDiagnosis: ['diag_balancer_cal'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e03',
      type: 'inspection',
      stationId: 'S36',
      title: 'Wheel Weights Correct, Hub Spec OK',
      description:
        'Physical inspection of wheels from the failed batch confirms correct wheel weight specifications and hub dimensions within tolerance. The wheels themselves are not defective — the problem is with how the balancing machine is measuring and directing weight placement.',
      supportsDiagnosis: [],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e04',
      type: 'history',
      stationId: 'S36',
      title: 'Balancing Machine Impact Event 3 Days Ago',
      description:
        'Site incident log records a forklift strike on the S36 balancing machine 3 days ago during a materials movement. The strike was recorded as minor with no immediate operational impact, but no recalibration was performed after the event.',
      supportsDiagnosis: ['diag_balancer_cal'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_balancer_cal',
      label: 'Wheel Balancer Impact Damage',
      description:
        "A forklift strike three days ago misaligned the balancing machine's measurement head. The machine's own self-diagnostic is reporting the fault. Wheels and hubs are dimensionally correct — the error is in the measurement and correction process.",
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e04'],
    },
    {
      id: 'diag_wheel_spec',
      label: 'Wheel Manufacturing Defect',
      description:
        'The incoming wheel batch has a mass distribution defect from the supplier, causing all wheels in this batch to be unbalanceable.',
      isCorrect: false,
      incorrectFeedback:
        'Physical inspection of the wheels confirms they are within dimensional and mass distribution specification. The problem is in the measurement machine, not the wheels. The balancing machine OUT indicator and the incident log are the key evidence.',
      supportingEvidenceIds: [],
    },
    {
      id: 'diag_hub_wear',
      label: 'Hub Bearing Wear',
      description:
        'Wheel hub bearing play has increased due to wear, causing the vibration measurement to be elevated even on correctly balanced wheels.',
      isCorrect: false,
      incorrectFeedback:
        'Hub inspection shows bearings within tolerance. Hub bearing wear would cause vibration in a consistent direction and would not trigger the balancing machine self-diagnostic OUT indicator.',
      supportingEvidenceIds: [],
    },
  ],

  interventionOptions: [
    {
      id: 'int_recal_balancer',
      label: 'Recalibrate Wheel Balancer',
      description:
        'Perform full wheel balancer recalibration procedure using the standard reference wheel. Verify the OUT indicator clears and run five test cycles before returning S36 to production.',
      durationMinutes: 20,
      estimatedCost: 900,
      requiresMechanic: true,
      isCorrect: true,
    },
    {
      id: 'int_inspect_wheels',
      label: '100% Wheel Inspection',
      description:
        'Halt production at S36 and perform 100% dimensional and mass inspection of all wheels in the current batch.',
      durationMinutes: 90,
      estimatedCost: 2000,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          '100% wheel inspection completed — all wheels are within specification. 90 minutes of downtime was spent confirming the wheels are not the problem. The balancing machine calibration remains uncorrected.',
      },
    },
    {
      id: 'int_replace_hub',
      label: 'Replace Hub Bearings',
      description:
        'Replace hub bearings on affected vehicles and inspect the hub assemblies for play or wear.',
      durationMinutes: 40,
      estimatedCost: 3500,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Hub bearings replaced on several vehicles — no improvement in balancing results. The balancing machine continues to report OUT and direct incorrect weight placement.',
      },
    },
  ],

  journalHints: ['wheel_balancer_calibration', 'impact_damage_protocol'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 40_000,
  },

  successMessage:
    'Wheel balancer recalibrated successfully. OUT indicator cleared. Post-assembly vibration readings returned to normal range.',
  failureMessage:
    'Wheel balancer remained out of calibration, producing incorrectly balanced wheels throughout the shift. Significant rework required at final inspection.',
};

// ── Scenario 8: Hydraulic Pressure Loss ──────────────────────

const qs_08_hydraulic_loss: DiagnosticScenario = {
  id: 'qs_08_hydraulic_loss',
  qualificationNumber: 8,
  title: 'Hydraulic System Degradation',
  subtitle: 'Final Zone — Station S28',
  description:
    'Station S28 hydraulic press is operating sluggishly. Pressure sensor readings are below minimum and fluid level is dropping. CCTV shows fluid accumulation under the press. Identify the root cause before the press fails completely.',
  seed: 1008,
  startingCapital: 75_000,
  durationMinutes: 480,

  primaryFaultStation: 'S28',
  affectedStations: ['S28'],

  fault: {
    type: 'mechanical_jam',
    severity: 'major',
    title: 'Hydraulic Seal Failure',
    hiddenDescription:
      'The primary hydraulic cylinder seal ring at S28 has cracked at the weld point on the seal housing. Hydraulic fluid is leaking past the damaged seal, causing both pressure loss and fluid level reduction. The crack is in the lower seal housing where stress concentrates.',
    triggerAtMinute: 4,
  },

  stationOverrides: [
    { stationId: 'S28', health: 58, wear: 0.65, anomalyScore: 0.68 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S28',
      sensorName: 'hydraulic_pressure',
      baseValue: 142,
      anomalousValue: 88,
      unit: 'bar',
      anomalyType: 'drift',
      triggerAtMinute: 4,
      rampMinutes: 6,
    },
    {
      stationId: 'S28',
      sensorName: 'fluid_level',
      baseValue: 100,
      anomalousValue: 72,
      unit: '%',
      anomalyType: 'drift',
      triggerAtMinute: 4,
      rampMinutes: 10,
    },
  ],

  cctvObservations: [
    'Press response sluggish — ram movement visibly slow on extension and retraction',
    'Small but steady fluid drip visible at lower seal housing',
    'Hydraulic fluid pooling on floor beneath press cylinder',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S28',
      title: 'Hydraulic Pressure Below Minimum',
      description:
        'System pressure has dropped to 88 bar — below the minimum operating threshold of 100 bar. At this pressure, the press cannot generate sufficient force for correct component forming. The drop is progressive, consistent with an active fluid leak.',
      anomalyValue: '88 bar',
      normalRange: 'Min operating: 100 bar; Normal: 130–150 bar',
      supportsDiagnosis: ['diag_seal'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S28',
      title: 'Fluid Level Dropping',
      description:
        'The hydraulic reservoir fluid level has dropped from 100% to 72% and continues to decline. The rate of drop is consistent with a small but steady leak rather than a catastrophic failure.',
      anomalyValue: '72% and declining',
      normalRange: 'Normal: 90–100%',
      supportsDiagnosis: ['diag_seal'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S28',
      title: 'Fluid Drip at Seal Housing',
      description:
        'CCTV clearly shows a steady drip of hydraulic fluid from the lower seal housing of the press cylinder. Fluid is pooling on the floor beneath the press. The leak location is consistent with a failed primary seal at the cylinder base.',
      supportsDiagnosis: ['diag_seal'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e04',
      type: 'inspection',
      stationId: 'S28',
      title: 'Seal Housing Crack Pattern',
      description:
        'Close inspection of the lower seal housing reveals a crack pattern at the weld point, approximately 40mm in length. The crack is allowing hydraulic fluid to escape past the primary seal ring under operating pressure.',
      supportsDiagnosis: ['diag_seal'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_seal',
      label: 'Hydraulic Seal Failure',
      description:
        'The primary seal ring has cracked at the weld point on the lower seal housing. Hydraulic fluid is leaking past the damaged seal, causing both the progressive pressure drop and the declining fluid level.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03', 'e04'],
    },
    {
      id: 'diag_pump_wear',
      label: 'Hydraulic Pump Wear',
      description:
        'Internal pump clearances have increased due to wear, reducing the pump output and causing insufficient system pressure.',
      isCorrect: false,
      incorrectFeedback:
        'Pump wear would cause reduced pressure but NOT a falling fluid level — no fluid is lost with internal pump wear. The visible fluid leak under the press and the declining reservoir level clearly indicate an external seal failure.',
      supportingEvidenceIds: ['e01'],
    },
    {
      id: 'diag_accumulator',
      label: 'Accumulator Pre-charge Loss',
      description:
        'The hydraulic accumulator has lost its nitrogen pre-charge, reducing its ability to maintain system pressure during peak demand.',
      isCorrect: false,
      incorrectFeedback:
        'Accumulator pre-charge loss would cause pressure fluctuations under peak load, not a steady progressive pressure decline. And it would not cause any fluid loss from the system. The visible drip and declining fluid level confirm an external leak.',
      supportingEvidenceIds: [],
    },
  ],

  interventionOptions: [
    {
      id: 'int_replace_seal',
      label: 'Replace Hydraulic Seals and Fluid Top-Up',
      description:
        'Take S28 offline. Drain the press cylinder, replace the cracked seal housing and primary seal ring, refill hydraulic fluid to specification, purge air from the system, and pressure test to 150 bar before restart.',
      durationMinutes: 35,
      estimatedCost: 2100,
      requiresMechanic: true,
      isCorrect: true,
    },
    {
      id: 'int_replace_pump',
      label: 'Replace Hydraulic Pump',
      description:
        'Remove and replace the hydraulic supply pump with a new unit, assuming the pump is the cause of pressure loss.',
      durationMinutes: 75,
      estimatedCost: 6500,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'New hydraulic pump installed after 75 minutes of downtime. System pressure briefly restored, but fluid continues to leak from the damaged seal housing. Fluid level continues to drop.',
      },
    },
    {
      id: 'int_recharge_accumulator',
      label: 'Recharge Accumulator',
      description:
        'Recharge the hydraulic accumulator nitrogen pre-charge to specification.',
      durationMinutes: 20,
      estimatedCost: 800,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Accumulator recharged but system pressure continues to decline and fluid loss continues. The seal leak is the root cause, unaffected by accumulator pre-charge.',
      },
    },
  ],

  journalHints: ['hydraulic_seals', 'fluid_system_maintenance'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 40_000,
  },

  successMessage:
    'Hydraulic seals replaced and system pressure restored to normal. No further fluid loss detected. S28 press operating at full force.',
  failureMessage:
    'The hydraulic seal failure progressed until the system lost pressure entirely. S28 press became inoperable, causing major production disruption.',
};

// ── Scenario 9: Electrical Instability ───────────────────────

const qs_09_electrical_instability: DiagnosticScenario = {
  id: 'qs_09_electrical_instability',
  qualificationNumber: 9,
  title: 'Electrical System Instability',
  subtitle: 'Paint Zone — Station S19',
  description:
    'Station S19 is experiencing severe electrical instability. Equipment is cycling on and off, lights are flickering, and an arc flash event was captured on CCTV. This is a safety-critical situation. Identify the electrical fault cause before an escalation occurs.',
  seed: 1009,
  startingCapital: 80_000,
  durationMinutes: 480,

  primaryFaultStation: 'S19',
  affectedStations: ['S19'],

  fault: {
    type: 'electrical_fault',
    severity: 'critical',
    title: 'Capacitor Bank Failure',
    hiddenDescription:
      'Two capacitors in the power factor correction capacitor bank at S19 have degraded and failed. These capacitors normally smooth voltage fluctuations; their failure causes voltage to oscillate wildly as reactive loads switch on and off, creating the observed instability and arc flash event.',
    triggerAtMinute: 3,
  },

  stationOverrides: [
    { stationId: 'S19', health: 45, wear: 0.6, anomalyScore: 0.9 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S19',
      sensorName: 'voltage',
      baseValue: 220,
      anomalousValue: 265,
      unit: 'V',
      anomalyType: 'noise',
      triggerAtMinute: 3,
      rampMinutes: 0,
    },
    {
      stationId: 'S19',
      sensorName: 'current',
      baseValue: 8.2,
      anomalousValue: 14.6,
      unit: 'A',
      anomalyType: 'spike',
      triggerAtMinute: 3,
      rampMinutes: 0,
    },
  ],

  cctvObservations: [
    'Station lighting flickering visibly — not correlated with any single load switch',
    'Equipment cycling on and off intermittently with no operator input',
    'Brief arc flash visible on control panel cabinet — immediately extinguished',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S19',
      title: 'Voltage Oscillation ±45V',
      description:
        'Voltage at S19 is oscillating ±45V around the nominal 220V — well outside the ±5V specification. The oscillation frequency correlates with reactive load switching cycles, characteristic of failed power factor correction capacitors.',
      anomalyValue: '220V ±45V oscillating',
      normalRange: 'Spec: 220V ±5V',
      supportsDiagnosis: ['diag_capacitor'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S19',
      title: 'Current Irregular Pattern',
      description:
        'Current draw is spiking irregularly between 8.2A and 14.6A without corresponding load changes. This current instability results from voltage oscillation forcing reactive loads to draw irregular currents.',
      anomalyValue: '8.2–14.6 A irregular',
      normalRange: 'Normal: 7.5–9.5 A',
      supportsDiagnosis: ['diag_capacitor'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S19',
      title: 'Panel Arc Flash',
      description:
        'CCTV captured a brief arc flash event inside the control panel cabinet at S19. Arc flash is a safety-critical event and indicates a moment of extreme voltage differential at an electrical contact point — consistent with failed capacitors allowing severe voltage spikes.',
      supportsDiagnosis: ['diag_capacitor'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e04',
      type: 'inspection',
      stationId: 'S19',
      title: 'Capacitor Bank Physical Inspection',
      description:
        'Physical inspection of the S19 power factor correction capacitor bank reveals two capacitors showing visible bulging on their housings — a definitive sign of internal pressure build-up from electrolyte breakdown. These capacitors have failed and must be replaced.',
      supportsDiagnosis: ['diag_capacitor'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_capacitor',
      label: 'Capacitor Bank Failure',
      description:
        'Two power factor correction capacitors in the S19 capacitor bank have degraded and failed internally. Without functioning capacitors to smooth reactive current, voltage oscillates severely with each load cycle, causing all observed electrical symptoms including the arc flash event.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03', 'e04'],
    },
    {
      id: 'diag_substation',
      label: 'Substation Feed Issue',
      description:
        'The incoming power supply from the facility substation is experiencing quality issues, delivering unstable voltage to the entire station.',
      isCorrect: false,
      incorrectFeedback:
        'Other stations on the same substation feed are operating normally. The instability is confined to S19. Additionally, the bulging capacitors found during inspection provide direct physical evidence of the failure location within the S19 electrical system.',
      supportingEvidenceIds: [],
    },
    {
      id: 'diag_grounding',
      label: 'Grounding Fault',
      description:
        'The protective earth connection has failed, creating a floating neutral that causes voltage instability and equipment malfunction.',
      isCorrect: false,
      incorrectFeedback:
        'A grounding fault would typically manifest as intermittent equipment faults and shock risk rather than the oscillating voltage waveform seen here. The capacitor bank inspection showing bulged units is definitive physical evidence of the actual failure.',
      supportingEvidenceIds: [],
    },
  ],

  interventionOptions: [
    {
      id: 'int_replace_capacitors',
      label: 'Replace Capacitor Bank',
      description:
        'Isolate S19 electrical supply, remove the failed capacitor bank, install a new replacement bank, perform insulation resistance testing, and restore power. Verify voltage stability before returning to production. Arc flash PPE required.',
      durationMinutes: 40,
      estimatedCost: 2800,
      requiresMechanic: false,
      isCorrect: true,
    },
    {
      id: 'int_isolate_station',
      label: 'Isolate Station, Call Utility',
      description:
        'Isolate S19 completely and call the facility power utility to investigate a suspected substation supply issue.',
      durationMinutes: 120,
      estimatedCost: 500,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Utility investigation found no faults on the substation supply. 2 hours of downtime wasted. The capacitor bank failure was identified on closer internal inspection after the utility cleared the supply.',
      },
    },
    {
      id: 'int_fix_grounding',
      label: 'Re-establish Grounding Connection',
      description:
        'Inspect and re-terminate all protective earth connections at S19 to eliminate any floating neutral risk.',
      durationMinutes: 20,
      estimatedCost: 600,
      requiresMechanic: false,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Grounding connections inspected and found satisfactory. Electrical instability and voltage oscillation continue unchanged. The capacitor bank failure is the root cause.',
      },
    },
  ],

  journalHints: ['power_factor_correction', 'capacitor_maintenance', 'arc_flash_safety'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 100,
    minFinancialAtEnd: 45_000,
  },

  successMessage:
    'Capacitor bank replaced. Voltage at S19 is now stable within ±3V of nominal. Arc flash risk eliminated. Station returned to safe operation.',
  failureMessage:
    'Electrical instability escalated. A second arc flash event triggered the automatic circuit breaker, shutting down S19 for the remainder of the shift and requiring a full electrical safety investigation.',
};

// ── Scenario 10: Cascading Failure ───────────────────────────

const qs_10_cascading_failure: DiagnosticScenario = {
  id: 'qs_10_cascading_failure',
  qualificationNumber: 10,
  title: 'Cascading Air System Contamination',
  subtitle: 'Multi-Station Investigation',
  description:
    'Three stations on the same compressed air branch — S05, S14, and S22 — are all showing pressure anomalies simultaneously. This is not a coincidence. A single root cause is degrading the shared air supply. Find it before the entire pneumatic system is compromised.',
  seed: 1010,
  startingCapital: 85_000,
  durationMinutes: 480,

  primaryFaultStation: 'S05',
  affectedStations: ['S05', 'S14', 'S22'],

  fault: {
    type: 'batch_contamination',
    severity: 'critical',
    title: 'Air Dryer Bypass Valve Failure',
    hiddenDescription:
      'The compressed air dryer bypass valve has stuck in the open position, allowing wet, unprocessed air to bypass the dryer and reach the production compressed air network. The moisture in the air is causing pressure fluctuations, pneumatic component corrosion, and control valve erratic behaviour across all stations on the affected air supply branch.',
    triggerAtMinute: 2,
  },

  stationOverrides: [
    { stationId: 'S05', health: 65, wear: 0.5, anomalyScore: 0.6 },
    { stationId: 'S14', health: 68, wear: 0.45, anomalyScore: 0.55 },
    { stationId: 'S22', health: 72, wear: 0.4, anomalyScore: 0.5 },
  ],

  sensorAnomalies: [
    {
      stationId: 'S05',
      sensorName: 'air_pressure',
      baseValue: 6.2,
      anomalousValue: 4.1,
      unit: 'bar',
      anomalyType: 'drift',
      triggerAtMinute: 2,
      rampMinutes: 5,
    },
    {
      stationId: 'S14',
      sensorName: 'air_pressure',
      baseValue: 6.0,
      anomalousValue: 3.8,
      unit: 'bar',
      anomalyType: 'drift',
      triggerAtMinute: 2,
      rampMinutes: 5,
    },
    {
      stationId: 'S22',
      sensorName: 'temperature',
      baseValue: 162,
      anomalousValue: 162,
      unit: '°C',
      anomalyType: 'noise',
      triggerAtMinute: 2,
      rampMinutes: 0,
    },
  ],

  cctvObservations: [
    'S05: Water droplets visible in pneumatic exhaust at valve block during tool operation',
    'S14: Condensation forming on pneumatic actuator housings during operation',
    'S22: Intermittent oven control valve cycling — oven temperature fluctuating ±25°C erratically',
  ],

  evidence: [
    {
      id: 'e01',
      type: 'sensor',
      stationId: 'S05',
      title: 'S05 Air Pressure Low',
      description:
        'Compressed air pressure at S05 has dropped to 4.1 bar — below the minimum operating requirement of 5.5 bar. This is causing pneumatic tools to operate at reduced force.',
      anomalyValue: '4.1 bar',
      normalRange: 'Spec: 5.5–7.0 bar',
      supportsDiagnosis: ['diag_air_contamination', 'diag_compressor_wear', 'diag_multiple_leaks'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e02',
      type: 'sensor',
      stationId: 'S14',
      title: 'S14 Air Pressure Low',
      description:
        'Compressed air pressure at S14 has dropped to 3.8 bar — below minimum. The simultaneous pressure drop at both S05 and S14, on the same air supply branch, indicates a shared upstream cause.',
      anomalyValue: '3.8 bar',
      normalRange: 'Spec: 5.5–7.0 bar',
      supportsDiagnosis: ['diag_air_contamination', 'diag_compressor_wear', 'diag_multiple_leaks'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e03',
      type: 'cctv',
      stationId: 'S05',
      title: 'Water Droplets in S05 Pneumatics',
      description:
        'CCTV inspection of the S05 pneumatic valve block shows visible water droplets being expelled with exhaust air during tool operation. The presence of liquid water in the compressed air system confirms moisture contamination — the air dryer is not functioning or is being bypassed.',
      supportsDiagnosis: ['diag_air_contamination'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e04',
      type: 'cctv',
      stationId: 'S14',
      title: 'Condensation on S14 Actuators',
      description:
        'S14 pneumatic actuator housings show visible condensation on external surfaces. This occurs when the compressed air contains enough moisture to condense as it expands through actuators — a clear sign of wet air reaching production equipment.',
      supportsDiagnosis: ['diag_air_contamination'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
    {
      id: 'e05',
      type: 'inspection',
      stationId: 'S05',
      title: 'Compressor Air Dryer Bypass Valve Open',
      description:
        'Physical inspection of the compressed air system infrastructure reveals the air dryer bypass valve is stuck in the OPEN position. This valve, when open, routes all compressed air around the dryer directly into the production network — delivering fully saturated air at ambient dew point.',
      supportsDiagnosis: ['diag_air_contamination'],
      discoveredAt: null,
      isKeyEvidence: true,
    },
    {
      id: 'e06',
      type: 'history',
      stationId: 'S05',
      title: 'Three Stations on Same Air Supply Branch',
      description:
        'Network diagram confirms S05, S14, and S22 are all served by the same compressed air supply branch from the main header. Any contamination or pressure issue upstream of this branch will simultaneously affect all three stations.',
      supportsDiagnosis: ['diag_air_contamination'],
      discoveredAt: null,
      isKeyEvidence: false,
    },
  ],

  diagnosisOptions: [
    {
      id: 'diag_air_contamination',
      label: 'Water Contamination in Compressed Air',
      description:
        'The compressed air dryer bypass valve is stuck open, routing wet, saturated air directly into the production network without drying. The moisture causes pressure fluctuations, control valve instability, and water droplets in pneumatic exhausts across all three affected stations.',
      isCorrect: true,
      supportingEvidenceIds: ['e01', 'e02', 'e03', 'e04', 'e05', 'e06'],
    },
    {
      id: 'diag_compressor_wear',
      label: 'Air Compressor Capacity Degradation',
      description:
        'The main air compressor has lost output capacity due to internal wear, resulting in insufficient pressure across all stations on the affected branch.',
      isCorrect: false,
      incorrectFeedback:
        'Compressor capacity loss would cause low pressure without moisture contamination. The water droplets in S05 pneumatics and condensation on S14 actuators cannot be explained by compressor wear — they confirm that wet, unprocessed air is reaching production equipment. The dryer bypass valve is the definitive finding.',
      supportingEvidenceIds: ['e01', 'e02'],
    },
    {
      id: 'diag_multiple_leaks',
      label: 'Multiple Simultaneous Line Leaks',
      description:
        'Independent air line leaks at each of the three stations are simultaneously causing pressure loss across the branch.',
      isCorrect: false,
      incorrectFeedback:
        'Three simultaneous independent leaks developing at the same time is statistically improbable. More importantly, line leaks would not explain the moisture contamination — water droplets in pneumatic exhausts and condensation on actuators cannot result from air line leaks. The dryer bypass is the common upstream cause.',
      supportingEvidenceIds: [],
    },
  ],

  interventionOptions: [
    {
      id: 'int_drain_fix_dryer',
      label: 'Drain Air System + Fix Dryer Bypass Valve',
      description:
        'Take the compressed air system offline. Drain condensate from all moisture traps and receiver tanks on the affected branch. Repair or replace the stuck bypass valve. Return the dryer to active service and purge the lines with dry air before restoring production.',
      durationMinutes: 45,
      estimatedCost: 1800,
      requiresMechanic: true,
      isCorrect: true,
    },
    {
      id: 'int_replace_compressor',
      label: 'Replace Main Air Compressor',
      description:
        'Take the production air system offline and replace the main compressor unit with a new installation.',
      durationMinutes: 180,
      estimatedCost: 18_000,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Three hours of downtime and $18,000 spent on a new compressor — but moisture contamination continues. The new compressor is also delivering wet air because the bypass valve is still stuck open, routing all air around the dryer.',
      },
    },
    {
      id: 'int_fix_each_station',
      label: 'Inspect Each Station Individually',
      description:
        'Assign technicians to inspect S05, S14, and S22 individually for local pneumatic faults.',
      durationMinutes: 90,
      estimatedCost: 3000,
      requiresMechanic: true,
      isCorrect: false,
      incorrectEffect: {
        healthDelta: 0,
        additionalCost: 0,
        message:
          'Individual station inspections found no local faults — all pneumatic components at each station are functioning. 90 minutes spent confirming the problem is upstream. The bypass valve failure was not addressed.',
      },
    },
  ],

  journalHints: ['compressed_air_system', 'air_dryer_maintenance', 'pneumatic_troubleshooting'],

  successCriteria: {
    correctDiagnosis: true,
    correctIntervention: true,
    minProductionAtEnd: 110,
    minFinancialAtEnd: 50_000,
  },

  successMessage:
    'Air system drained, dryer bypass valve repaired, and lines purged. All three stations restored to normal pressure. Moisture contamination eliminated.',
  failureMessage:
    'Moisture contamination propagated through pneumatic actuators across all three stations, causing component corrosion and multiple failures. Extended production shutdown required.',
};

// ── Disaster Scenario 11: Blackout ───────────────────────────

const ds_11_blackout: DisasterScenario = {
  id: 'ds_11_blackout',
  type: 'blackout',
  title: 'Facility Power Blackout',
  description:
    'A fault in the main facility electrical switchboard has caused a complete loss of power to all 42 production stations. The conveyor system has stopped and all powered equipment is offline. Emergency lighting has activated. Follow the power restoration procedure to bring the facility back online in the correct sequence.',
  triggerAtMinute: 30,
  warningAtMinute: 25,
  affectedStations: [
    'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09',
    'S10', 'S11', 'S12', 'S13', 'S14', 'S15', 'S16', 'S17', 'S18',
    'S19', 'S20', 'S21', 'S22', 'S23', 'S24', 'S25', 'S26', 'S27',
    'S28', 'S29', 'S30', 'S31', 'S32', 'S33', 'S34', 'S35', 'S36',
    'S37', 'S38', 'S39', 'S40', 'S41', 'S42',
  ],
  healthDamageRange: [0, 5],
  conveyorStop: true,
  powerLoss: true,
  recoverySteps: [
    {
      id: 'step_01',
      title: 'Isolate Faulty Breaker',
      description:
        'Locate and isolate the tripped main breaker in Switchboard A that caused the blackout. Confirm breaker is physically locked open before proceeding.',
      actionRequired: 'isolate_breaker',
    },
    {
      id: 'step_02',
      title: 'Reset Main Substation',
      description:
        'With the faulty breaker isolated, reset the main substation transformer and confirm incoming supply voltage is nominal (11kV). Coordinate with utility if incoming supply is also affected.',
      actionRequired: 'reset_substation',
    },
    {
      id: 'step_03',
      title: 'Restore Distribution Panel A',
      description:
        'Re-energise Distribution Panel A serving the Body Zone (S01–S14). Check all panel indicators are green before closing the panel breakers. Verify Body Zone station indicators respond.',
      actionRequired: 'restore_panel_a',
    },
    {
      id: 'step_04',
      title: 'Restore Distribution Panel B',
      description:
        'Re-energise Distribution Panel B serving the Paint Zone and Final Zone (S15–S42). Confirm all panel breakers close successfully and station control systems initialise.',
      actionRequired: 'restore_panel_b',
    },
    {
      id: 'step_05',
      title: 'Verify All Stations and Restart Conveyor',
      description:
        'Walk the production floor and verify all 42 station control panels show READY status. Confirm no residual fault indicators. Restart the main conveyor system at low speed for one cycle before returning to normal production speed.',
      actionRequired: 'verify_and_restart',
    },
  ],
};

// ── Disaster Scenario 12: Earthquake ─────────────────────────

const ds_12_earthquake: DisasterScenario = {
  id: 'ds_12_earthquake',
  type: 'earthquake',
  title: 'Seismic Event — Cascading Damage',
  description:
    'A magnitude 5.2 seismic event has struck the facility. The main building structure is intact but seven production stations have suffered structural mounting damage from equipment movement during the event. The conveyor system has executed an automatic emergency stop. Assess damage and restore production in priority order.',
  triggerAtMinute: 20,
  warningAtMinute: 18,
  affectedStations: ['S03', 'S07', 'S12', 'S19', 'S28', 'S35', 'S42'],
  healthDamageRange: [15, 45],
  conveyorStop: true,
  powerLoss: false,
  recoverySteps: [
    {
      id: 'step_01',
      title: 'Safety Sweep and Evacuation Check',
      description:
        'Conduct a full production floor safety sweep. Confirm all personnel are accounted for and no injuries have occurred. Check for structural damage, gas leaks, and fluid spills that pose immediate hazard. Do not restart any equipment until safety sweep is complete.',
      actionRequired: 'safety_sweep',
    },
    {
      id: 'step_02',
      title: 'Structural Damage Assessment',
      description:
        'Inspect the seven affected stations (S03, S07, S12, S19, S28, S35, S42) for mounting bolt shear, frame distortion, and foundation anchor damage. Record damage severity at each station on the assessment form. Prioritise stations by production impact.',
      actionRequired: 'damage_assessment',
    },
    {
      id: 'step_03',
      title: 'Emergency Repairs — Priority Stations',
      description:
        'Complete emergency structural repairs at the highest-priority damaged stations — retighten or replace sheared anchor bolts, re-level equipment bases, and confirm stations are safely secured before re-energising.',
      actionRequired: 'emergency_repairs',
    },
    {
      id: 'step_04',
      title: 'Sensor and Calibration Re-check',
      description:
        'Following seismic movement, all sensor mountings and calibration references at the affected stations must be verified. Re-zero vibration sensors, check alignment jig positions, and re-verify torque sensor calibration. Issue new calibration certificates before restart.',
      actionRequired: 'recalibrate_sensors',
    },
    {
      id: 'step_05',
      title: 'Staged Conveyor Restart',
      description:
        'Restart the conveyor in stages — Body Zone first, then Paint Zone, then Final Zone. Run each zone at 50% speed for three cycles before advancing to full speed. Monitor all repaired stations closely during the first full-production cycle and halt immediately if anomalies are detected.',
      actionRequired: 'staged_restart',
    },
  ],
};

// ── Exports ───────────────────────────────────────────────────

export const DIAGNOSTIC_SCENARIOS: DiagnosticScenario[] = [
  qs_01_conveyor_slowdown,
  qs_02_welding_failure,
  qs_03_paint_inconsistency,
  qs_04_engine_fitting,
  qs_05_motor_overheat,
  qs_06_sensor_malfunction,
  qs_07_wheel_defect,
  qs_08_hydraulic_loss,
  qs_09_electrical_instability,
  qs_10_cascading_failure,
];

export const DISASTER_SCENARIOS: DisasterScenario[] = [
  ds_11_blackout,
  ds_12_earthquake,
];

export const QUALIFICATION_SCENARIOS: DiagnosticScenario[] = DIAGNOSTIC_SCENARIOS.filter(
  (s) => s.qualificationNumber >= 1 && s.qualificationNumber <= 10,
);

export function getScenarioById(id: string): DiagnosticScenario | undefined {
  return DIAGNOSTIC_SCENARIOS.find((s) => s.id === id);
}
