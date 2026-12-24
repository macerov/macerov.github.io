/* ============================================================================
   MACE ROV — Central Content & Verification Data Module
   All specs separated into verified CAD / team-confirmed context vs pending.
   Status keys:
     'operational'  -> OPERATIONAL
     'integrated'   -> INTEGRATED / VALIDATION PENDING
     'development'  -> IN DEVELOPMENT
     'planned'      -> PLANNED
   ============================================================================ */

export const STATUS_META = {
  operational: { label: 'Operational', cls: 'status--ok' },
  integrated: { label: 'Integrated · Validation Pending', cls: 'status--pending' },
  development: { label: 'In Development', cls: 'status--dev' },
  planned: { label: 'Planned', cls: 'status--plan' },
};

export const COMPONENT_INFO = {
  sidecoversharp: {
    name: 'SIDE_COVER_SHARP (×4)',
    role: 'Protective angled corner guard housing each horizontal outer thruster.',
    material: 'CAD material: ABS / anodized red finish',
    rationale: 'Shields outer U2_Mini propellers from pool-wall or gate contact during manoeuvring.',
    status: 'integrated',
  },
  u2mini: {
    name: 'U2_Mini Thruster Array (×8)',
    role: 'Provides multi-axis propulsion: four inner vertical heave pods and four angled corner horizontal pods.',
    material: 'CAD material: Powder-coated black housing · 3-blade propeller',
    rationale: 'Vectored corner pods plus inner vertical pods support surge, sway, heave, and yaw control.',
    status: 'integrated',
  },
  holdermain: {
    name: 'HOLDER_MAIN (×6)',
    role: 'Upper and lower clamping rings tying the central acrylic hull to the frame arms.',
    material: 'CAD material: Anodized red / ABS structural ring',
    rationale: 'Distributes structural loads evenly around the cylindrical pressure enclosure.',
    status: 'integrated',
  },
  arm: {
    name: 'Skeleton Frame Arms (×4)',
    role: 'Twin-layered open-frame plates linking central clamping rings to corner thruster guards.',
    material: 'CAD material: Red / dark coated plate',
    rationale: 'Open cut-outs reduce unnecessary surface drag while maintaining rigid thruster spacing.',
    status: 'integrated',
  },
  cchannel: {
    name: 'C_CHANNEL Brackets',
    role: 'Structural cross-bracing struts connecting upper and lower arm plates.',
    material: 'CAD material: Bead-blasted aluminum',
    rationale: 'Maintains vertical clearance and torsional rigidity between upper and lower plates.',
    status: 'integrated',
  },
  endcap3mm: {
    name: 'Front Endcap (endcap_3mm)',
    role: 'Forward sealed closure on the cylindrical acrylic pressure enclosure.',
    material: 'CAD material: Acrylic viewport + ring seal',
    rationale: 'Provides optical visibility for forward electronics/camera packaging while sealing the hull.',
    status: 'integrated',
  },
  endcap241126: {
    name: 'Rear Endcap (endcap_24_11_26)',
    role: 'Aft sealed closure accommodating mounting and cable pass-through interface.',
    material: 'CAD material: Rigid plate / seal cap',
    rationale: 'Designed for removable service access to the internal electronics sled.',
    status: 'integrated',
  },
  '4500orange': {
    name: 'Internal Pack (4500_orange)',
    role: 'Internal power pack envelope mounted on the lower electronics sled (155 × 30 × 50 mm).',
    material: 'Exact chemistry, voltage & capacity: To be confirmed',
    rationale: 'Low central placement keeps vehicle mass near the centre of gravity.',
    status: 'integrated',
  },
  hallsensor: {
    name: 'Hall Sensor v1',
    role: 'Internal magnetic/hall sensing module mounted inside the pressure enclosure (27.8 × 6.5 × 14.8 mm).',
    material: 'Exact integration role & wiring: To be confirmed',
    rationale: 'Mounted high inside the sealed vessel for accessible inspection.',
    status: 'development',
  },
  plate: {
    name: 'Internal Sled (plate)',
    role: 'Removable 220 mm mounting sled inside the clear acrylic pressure tube.',
    material: 'CAD material: Dark coated plate + Component13 tray',
    rationale: 'Allows electronics to be assembled and serviced outside the tube before sliding in.',
    status: 'integrated',
  },
  component18: {
    name: 'Hull Collars (Component18 ×3)',
    role: 'Three circumferential collar clamps positioned at X = −115, 0, and +115 mm.',
    material: 'CAD material: Dark anodized finish',
    rationale: 'Interfaces the cylindrical enclosure cleanly with HOLDER_MAIN rings.',
    status: 'integrated',
  },
  component72: {
    name: 'Dorsal Pod (Component72)',
    role: 'Top-mounted auxiliary housing on the central hull axis.',
    material: 'CAD material: Satin grey finish',
    rationale: 'Reserves accessible upper-deck volume above the main enclosure.',
    status: 'development',
  },
  screw: {
    name: 'DIN 912 M3 Fasteners',
    role: 'Socket-head cap screws (M3×14 / M3×16) and nuts securing frame layers and caps.',
    material: 'A2 stainless steel (CAD spec)',
    rationale: 'Standardized corrosion-resistant metric hardware simplifies maintenance.',
    status: 'integrated',
  },
};

export const EVO_DATA = [
  {
    ver: 'VERSION 01 · INITIAL CONCEPT',
    title: 'Concept layout',
    img: 'assets/evolution/v1.webp',
    shortLbl: 'V01 · Concept',
    status: 'development',
    desc: 'Established the baseline cylindrical pressure vessel, front dome viewport, four curved outrigger arms, and initial perimeter thruster layout.',
    points: [
      'Changed: Open mid-section hull with four curved white outrigger arms',
      'Why: Validate overall component packaging and thruster clearance early',
      'Note: Concept-stage CAD render; superseded by V02–V04 iterations',
    ],
  },
  {
    ver: 'VERSION 02 · REFINED BODY',
    title: 'Body refinement',
    img: 'assets/evolution/v2.webp',
    shortLbl: 'V02 · Refined',
    status: 'development',
    desc: 'Replaced narrow outrigger arms with a cohesive wrap-around fairing body, integrating vertical thruster shrouds tightly into the hull profile.',
    points: [
      'Changed: Continuous red shell enveloping side thruster mounts',
      'Why: Improve structural continuity and protect internal tube sides',
      'Note: Superseded after evaluating fabrication and service access trade-offs',
    ],
  },
  {
    ver: 'VERSION 03 · STRUCTURAL DETAIL',
    title: 'Integrated detailing',
    img: 'assets/evolution/v3.webp',
    shortLbl: 'V03 · Detailed',
    status: 'development',
    desc: 'Added explicit upper-deck fastener patterns, mounting ports, and dual-tone side caps while refining the forward electronics bay.',
    points: [
      'Changed: Added mounting hole arrays and flat corner thruster caps',
      'Why: Prepare hull geometry for mechanical fastening and assembly',
      'Note: Transition step toward the open-frame metal redesign in V04',
    ],
  },
  {
    ver: 'VERSION 04 · LATEST FRAME',
    title: 'Frame redesign (Current CAD)',
    img: 'assets/evolution/v4.webp',
    shortLbl: 'V04 · Latest',
    status: 'integrated',
    desc: 'Current CAD baseline loaded in the interactive 3D viewer: transitions from closed fairings to a twin-plate skeleton frame with angled corner guards, C-channel struts, and six clamping rings around the acrylic tube.',
    points: [
      'Changed: Open-frame twin plates, SIDE_COVER_SHARP guards, and C_CHANNEL bracing',
      'Why: Better service access, modular assembly, and rigid thruster alignment',
      'Remaining: Full physical pool/pressure validation pending',
    ],
  },
];
