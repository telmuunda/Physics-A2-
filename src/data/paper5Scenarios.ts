export interface PlanningScenario {
  id: string;
  title: string;
  investigationBrief: string;
  givenEquation: string;
  constantsToDetermine: string;
  diagramDescription: string;
  svgDiagram: string;
  independentVariable: {
    name: string;
    symbol: string;
    units: string;
    howVaried: string;
  };
  dependentVariable: {
    name: string;
    symbol: string;
    units: string;
    howMeasured: string;
    instrument: string;
  };
  controlledVariables: {
    variable: string;
    howControlled: string;
  }[];
  methodOfAnalysis: {
    linearizedEquation: string;
    graphYAxis: string;
    graphXAxis: string;
    gradientExpression: string;
    yInterceptExpression: string;
    constantDetermination: string;
  };
  safetyRequirement: {
    hazard: string;
    risk: string;
    precaution: string;
    unacceptableGeneralization: string;
  };
  additionalDetailPoints: {
    category: string;
    point: string;
    whyRequired: string;
  }[];
}

export interface AnalysisDataRow {
  index: number;
  rawX: number; // e.g. mass m / kg
  rawY: number; // e.g. period T / s
  uncertY: number; // e.g. +- 0.05 s
  calcX: number; // e.g. m^1/2
  calcY: number; // e.g. T^2 / s^2
  calcUncertY: number; // absolute uncertainty
}

export interface AnalysisScenario {
  id: string;
  title: string;
  context: string;
  relationshipEquation: string;
  constantsToFind: string;
  tableData: AnalysisDataRow[];
  tableHeaders: {
    rawX: string;
    rawY: string;
    calcX: string;
    calcY: string;
    calcUncertY: string;
  };
  sfRuleExplanation: string;
  bestFitGradient: number;
  worstFitGradient: number;
  bestFitIntercept: number;
  worstFitIntercept: number;
  finalTargetConstant: {
    symbol: string;
    expression: string;
    bestValue: number;
    uncertainty: number;
    unit: string;
  };
}

export const PLANNING_SCENARIOS: PlanningScenario[] = [
  {
    id: 'plan_wire_standing_wave',
    title: 'Standing Waves on a Stretched Wire (Frequency vs Tension)',
    investigationBrief:
      'A student is investigating stationary waves on a stretched steel wire of length L and mass per unit length μ. It is suggested that the fundamental resonant frequency f of the wire is related to tension T by the relationship f = k Tⁿ where k and n are constants. Design a laboratory experiment to test this relationship and determine values for k and n.',
    givenEquation: 'f = k T^n',
    constantsToDetermine: 'k and n',
    diagramDescription:
      'Stretched wire between vibration generator and pulley with slotted masses. Signal generator connected to vibration generator, wooden bridges defining length L.',
    svgDiagram: `<svg viewBox="0 0 560 330" role="img" class="block w-full max-w-[36rem] text-[22px] sm:text-[17px]" fill="none" stroke="var(--color-ink)" stroke-width="2" stroke-linejoin="round">
      <title>A horizontal wire runs from a vibration generator, over two wooden bridges a distance L apart, and over a pulley at the end of the bench to hanging slotted masses. A signal generator is connected to the vibration generator.</title>
      <!-- Bench -->
      <rect x="8" y="230" width="454" height="12" fill="var(--color-shade)"/>
      <!-- Signal generator, wired to the vibration generator -->
      <rect x="20" y="20" width="112" height="60" fill="var(--color-paper)"/>
      <path d="M36 80V172M54 80V172" stroke-width="1.5"/>
      <rect x="20" y="172" width="112" height="58" fill="var(--color-paper)"/>
      <path d="M100 172V150" stroke-width="3"/>
      <!-- Bridges -->
      <path d="M170 150L154 230H186ZM410 150L394 230H426Z" fill="var(--color-paper)"/>
      <!-- Pulley, clamped to the bench -->
      <path d="M486 168L450 236" stroke-width="4"/>
      <circle cx="486" cy="168" r="18" fill="var(--color-paper)"/>
      <circle cx="486" cy="168" r="2.5" fill="var(--color-ink)"/>
      <!-- Wire: level from generator to pulley, then down to the masses -->
      <path d="M100 150H486A18 18 0 0 1 504 168V262"/>
      <path d="M482 262H526V274H482ZM482 274H526V286H482ZM482 286H526V298H482Z" fill="var(--color-shade)"/>
      <!-- Length L between the bridges -->
      <g stroke-width="1.25">
        <path d="M170 144V100M410 144V100M174 108H406"/>
        <path d="M170 108l11-4.5v9zM410 108l-11-4.5v9z" fill="var(--color-ink)" stroke="none"/>
        <path d="M486 104V144M211 199H180M369 199H400" stroke="var(--color-pencil)"/>
      </g>
      <g fill="var(--color-ink)" stroke="none" text-anchor="middle">
        <text x="76" y="45">signal</text><text x="76" y="68">generator</text>
        <text x="76" y="196">vibration</text><text x="76" y="219">generator</text>
        <text x="290" y="96">L (metre rule)</text>
        <text x="290" y="139">steel wire</text>
        <text x="290" y="206">wooden bridges</text>
        <text x="486" y="96">pulley</text>
        <text x="470" y="279" text-anchor="end">slotted masses</text>
        <text x="470" y="304" text-anchor="end">T = mg</text>
      </g>
    </svg>`,
    independentVariable: {
      name: 'Tension in the wire',
      symbol: 'T',
      units: 'N',
      howVaried:
        'Vary the tension T by adding slotted masses m to the mass hanger suspended over the pulley, where T = mg (at least 6 different masses).',
    },
    dependentVariable: {
      name: 'Resonant fundamental frequency',
      symbol: 'f',
      units: 'Hz',
      howMeasured:
        'Adjust signal generator frequency until a stationary wave with a single loop (antinode at centre, nodes at bridges) reaches maximum amplitude.',
      instrument:
        'Calibrated signal generator (read directly from digital display or measure period on oscilloscope).',
    },
    controlledVariables: [
      {
        variable: 'Vibrating length of wire L',
        howControlled:
          'Keep position of the two wooden triangular bridges fixed; measure L using a metre rule with millimeter precision.',
      },
      {
        variable: 'Mass per unit length of wire μ',
        howControlled:
          'Use the exact same continuous strand of wire throughout the experiment without cutting or replacing.',
      },
    ],
    methodOfAnalysis: {
      linearizedEquation: 'ln(f) = n ln(T) + ln(k)',
      graphYAxis: 'ln(f)',
      graphXAxis: 'ln(T)',
      gradientExpression: 'gradient = n',
      yInterceptExpression: 'y-intercept = ln(k)',
      constantDetermination:
        'n is determined directly from the gradient of the best-fit line. k is determined from k = e^(y-intercept).',
    },
    safetyRequirement: {
      hazard: 'Stretched wire under high mechanical tension',
      risk: 'Wire could snap unexpectedly and cause eye injury or facial lacerations',
      precaution:
        'Wear safety goggles and place a protective transparent screen / cushion beneath the suspended masses; do not stand directly in line with the stretched wire.',
      unacceptableGeneralization:
        "Writing 'be careful with masses' or 'wear lab coat' is awarded 0 marks in Paper 5.",
    },
    additionalDetailPoints: [
      {
        category: 'Apparatus detail',
        point:
          'Measure mass m of slotted masses using a top-pan balance with ±0.01 g precision rather than relying on stamped values.',
        whyRequired: 'Eliminates systematic zero or calibration errors in masses.',
      },
      {
        category: 'Apparatus detail',
        point:
          'Determine mass per unit length μ by measuring mass of known 1.0 m wire sample on top-pan balance and diameter with micrometer screw gauge.',
        whyRequired: 'Confirms wire uniformity.',
      },
      {
        category: 'Measurement precision',
        point:
          'Check that the waveform is indeed the fundamental frequency (one loop, 1 antinode, 2 nodes at bridges) and not a higher harmonic.',
        whyRequired: 'Prevents confusing n=1 mode with higher modes.',
      },
      {
        category: 'Reduction of uncertainty',
        point:
          'Approach resonance frequency from both higher and lower frequencies to determine the exact peak with minimum uncertainty.',
        whyRequired: 'Reduces subjective visual error in finding resonance.',
      },
      {
        category: 'Mechanical stability',
        point:
          'Use low-friction pulley and ensure string/wire does not touch edge of bench.',
        whyRequired: 'Ensures tension in horizontal wire strictly equals mg.',
      },
      {
        category: 'Elastic limit',
        point:
          'Ensure the maximum tension applied does not exceed the elastic limit of the steel wire.',
        whyRequired: 'Prevents plastic deformation altering μ.',
      },
    ],
  },
  {
    id: 'plan_solenoid_magnetic_field',
    title: 'Magnetic Flux Density of a Solenoid (Hall Probe Investigation)',
    investigationBrief:
      'A student suggests that the magnetic flux density B at the centre of a long solenoid depends on the current I according to B = c Iⁿ where c and n are constants. Design an experiment using a calibrated Hall probe to investigate this relationship and determine c and n.',
    givenEquation: 'B = c I^n',
    constantsToDetermine: 'c and n',
    diagramDescription:
      'Solenoid connected to DC power supply, ammeter, and rheostat. Calibrated Hall probe clamped inside centre of solenoid connected to millivoltmeter.',
    svgDiagram: `<svg viewBox="0 0 560 384" role="img" class="block w-full max-w-[36rem] text-[22px] sm:text-[17px]" fill="none" stroke="var(--color-ink)" stroke-width="2" stroke-linejoin="round">
      <title>A solenoid in series with a d.c. supply, an ammeter and a rheostat. A Hall probe lies on the axis with its tip at the centre of the solenoid, connected to a millivoltmeter.</title>
      <!-- Axis and back of the coil -->
      <path d="M150 130H440" stroke="var(--color-pencil)" stroke-width="1" stroke-dasharray="12 4 2 4"/>
      <path d="M180 88a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84m10-84a12 42 0 0 1 10 84" stroke="#a9b1ad"/>
      <!-- Hall probe on the axis, tip at the centre -->
      <rect x="280" y="125" width="162" height="10" fill="var(--color-paper)" stroke-width="1.5"/>
      <rect x="274" y="123" width="12" height="14" fill="var(--color-ink)"/>
      <path d="M442 127H498V88M442 133H512V88" stroke-width="1.5"/>
      <circle cx="505" cy="66" r="24" fill="var(--color-paper)"/>
      <!-- Front of the coil -->
      <path d="M170 172a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84m10 84a12 42 0 0 1 10-84"/>
      <!-- Series circuit -->
      <path d="M170 172V210H50V320H112M146 320H260M300 320H390M450 320H510V210H390V172"/>
      <path d="M112 302V338M136 302V338M122 320H136"/>
      <path d="M122 311V329M146 311V329" stroke-width="5"/>
      <circle cx="280" cy="320" r="20" fill="var(--color-paper)"/>
      <rect x="390" y="309" width="60" height="22" fill="var(--color-paper)"/>
      <path d="M396 344L440 299" stroke-width="1.5"/>
      <path d="M447 292l-5 13-8-8z" fill="var(--color-ink)" stroke="none"/>
      <!-- Leader lines -->
      <path d="M252 46L278 121M128 124L158 128" stroke="var(--color-pencil)" stroke-width="1.25"/>
      <g fill="var(--color-ink)" stroke="none" text-anchor="middle">
        <text x="236" y="38">Hall probe on axis</text>
        <text x="82" y="130">solenoid</text>
        <text x="552" y="32" text-anchor="end">millivoltmeter</text>
        <text x="505" y="73" font-size="19">mV</text>
        <text x="280" y="327" font-size="20">A</text>
        <text x="129" y="372">d.c. supply</text>
        <text x="280" y="372">ammeter</text>
        <text x="420" y="372">rheostat</text>
      </g>
    </svg>`,
    independentVariable: {
      name: 'Current in the solenoid',
      symbol: 'I',
      units: 'A',
      howVaried:
        'Vary the variable resistor (rheostat) or variable DC power supply voltage to obtain at least 6 different current values measured by digital ammeter.',
    },
    dependentVariable: {
      name: 'Magnetic flux density',
      symbol: 'B',
      units: 'T',
      howMeasured:
        'Read Hall voltage V_H on calibrated millivoltmeter and convert to B using manufacturer calibration constant (or direct Tesla meter).',
      instrument: 'Calibrated Hall probe and digital millivoltmeter / Tesla meter.',
    },
    controlledVariables: [
      {
        variable: 'Position and orientation of Hall probe',
        howControlled:
          'Clamp the Hall probe rigidly so the probe face is perpendicular to solenoid axis and located at the exact centre along the length.',
      },
      {
        variable: 'Number of turns per unit length n',
        howControlled:
          'Keep the solenoid fixed in length and number of turns throughout all trials.',
      },
    ],
    methodOfAnalysis: {
      linearizedEquation: 'ln(B) = n ln(I) + ln(c)',
      graphYAxis: 'ln(B)',
      graphXAxis: 'ln(I)',
      gradientExpression: 'gradient = n',
      yInterceptExpression: 'y-intercept = ln(c)',
      constantDetermination:
        'Constant n equals the gradient of the straight line. Constant c is determined from c = e^(y-intercept).',
    },
    safetyRequirement: {
      hazard: 'High electrical current flowing through solenoid coils over time',
      risk: 'Coils become hot and cause skin burns upon contact',
      precaution:
        'Switch off circuit between measurements to allow cooling; avoid touching bare copper coils with bare hands; use insulated wire.',
      unacceptableGeneralization:
        "Writing 'electric shock' for low DC voltage (e.g. 12V) is rejected by examiners. Must specify heating hazard.",
    },
    additionalDetailPoints: [
      {
        category: 'Background subtraction',
        point:
          "Zero the Hall probe or record the Earth's background magnetic flux density with zero solenoid current and subtract from all subsequent readings.",
        whyRequired: "Eliminates Earth's magnetic field and stray laboratory fields.",
      },
      {
        category: 'Probe orientation',
        point:
          'Rotate the Hall probe until maximum Hall voltage is registered to ensure probe surface is perpendicular to field lines.',
        whyRequired: 'Hall voltage is proportional to cos(θ); max voltage ensures θ = 0.',
      },
      {
        category: 'Heating prevention',
        point:
          'Use a switch in the circuit and only close for short periods while taking readings to prevent heating altering resistance.',
        whyRequired: 'Temperature coefficient of resistance would cause current drift.',
      },
      {
        category: 'Ammeter precision',
        point:
          'Use a digital multimeter on 10 A or 2 A DC range with 0.01 A precision.',
        whyRequired: 'Ensures high precision in current measurements.',
      },
    ],
  },
];

export const ANALYSIS_SCENARIOS: AnalysisScenario[] = [
  {
    id: 'ana_capacitor_discharge',
    title: 'Paper 5 Q2: Capacitor Discharge through Resistor',
    context:
      'A student investigates the discharge of a capacitor through a fixed resistor R = 82 kΩ. The potential difference V across the capacitor is measured at various times t. The relationship is suggested to be V = V₀ e^(-t / RC).',
    relationshipEquation: 'V = V₀ e^(-t / RC)',
    constantsToFind: 'C (Capacitance) and V₀ (Initial potential difference)',
    sfRuleExplanation:
      'Values of ln(V) must have the number of decimal places corresponding to the number of significant figures in V (V is given to 2 s.f., so ln(V) must be 2 or 3 decimal places). Absolute uncertainty Δln(V) = ΔV / V.',
    tableHeaders: {
      rawX: 't / s',
      rawY: 'V / V',
      calcX: 't / s',
      calcY: 'ln(V)',
      calcUncertY: '± Δln(V)',
    },
    tableData: [
      { index: 1, rawX: 10, rawY: 8.8, uncertY: 0.2, calcX: 10, calcY: 2.175, calcUncertY: 0.023 },
      { index: 2, rawX: 20, rawY: 7.2, uncertY: 0.2, calcX: 20, calcY: 1.974, calcUncertY: 0.028 },
      { index: 3, rawX: 30, rawY: 5.9, uncertY: 0.2, calcX: 30, calcY: 1.775, calcUncertY: 0.034 },
      { index: 4, rawX: 40, rawY: 4.8, uncertY: 0.2, calcX: 40, calcY: 1.569, calcUncertY: 0.042 },
      { index: 5, rawX: 50, rawY: 3.9, uncertY: 0.2, calcX: 50, calcY: 1.361, calcUncertY: 0.051 },
      { index: 6, rawX: 60, rawY: 3.2, uncertY: 0.2, calcX: 60, calcY: 1.163, calcUncertY: 0.063 },
    ],
    bestFitGradient: -0.0202,
    worstFitGradient: -0.0219,
    bestFitIntercept: 2.378,
    worstFitIntercept: 2.416,
    finalTargetConstant: {
      symbol: 'C',
      expression: 'C = -1 / (m × R)',
      bestValue: 6.04e-4, // ~604 μF
      uncertainty: 0.51e-4,
      unit: 'F',
    },
  },
];
