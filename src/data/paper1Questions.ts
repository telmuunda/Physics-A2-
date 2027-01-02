export type Letter = 'A' | 'B' | 'C' | 'D';

export interface MultipleChoiceQuestion {
  topic: string;
  question: string;
  /** In order, A to D. */
  options: [string, string, string, string];
  answer: Letter;
  /** How to reach the answer, and where the tempting wrong option comes from. */
  working: string;
}

/** Forty original questions in syllabus order, the length of a full Paper 1. Take g as 9.81 m s⁻². */
export const PAPER_1_QUESTIONS: MultipleChoiceQuestion[] = [
  // --- Physical quantities and units ---
  {
    topic: 'Quantities and units',
    question: 'Which quantity is an SI base quantity?',
    options: ['electric charge', 'electric current', 'potential difference', 'resistance'],
    answer: 'B',
    working:
      'The base quantities you need are mass, length, time, current and thermodynamic temperature. Charge is derived: 1 C = 1 A s.',
  },
  {
    topic: 'Quantities and units',
    question: 'What are the SI base units of pressure?',
    options: ['kg m⁻¹ s⁻²', 'kg m s⁻²', 'kg m² s⁻²', 'kg m⁻² s⁻¹'],
    answer: 'A',
    working: 'Pressure = force / area = kg m s⁻² / m² = kg m⁻¹ s⁻². Option B is force and option C is energy.',
  },
  {
    topic: 'Quantities and units',
    question:
      'The mass of a metal cube is measured with an uncertainty of 2%, and the length of its side with an uncertainty of 1%. What is the percentage uncertainty in the calculated density?',
    options: ['1%', '3%', '5%', '6%'],
    answer: 'C',
    working:
      'ρ = m / L³, so the percentage uncertainty is 2% + 3 × 1% = 5%. Uncertainties add even though the volume is divided. Option B forgets the power of 3.',
  },
  {
    topic: 'Quantities and units',
    question: 'What is a reasonable estimate of the kinetic energy of an Olympic sprinter at full speed?',
    options: ['4 J', '40 J', '400 J', '4 kJ'],
    answer: 'D',
    working: 'Take a mass of 80 kg and a speed of 10 m s⁻¹: ½ × 80 × 10² = 4000 J = 4 kJ.',
  },
  {
    topic: 'Quantities and units',
    question:
      'A micrometer reads +0.02 mm when its jaws are fully closed. It reads 1.38 mm when closed on a wire. What is the diameter of the wire?',
    options: ['1.34 mm', '1.36 mm', '1.38 mm', '1.40 mm'],
    answer: 'B',
    working:
      'Every reading is 0.02 mm too large, so subtract the zero error: 1.38 - 0.02 = 1.36 mm. A zero error is systematic, so repeating the reading does not remove it.',
  },
  // --- Kinematics ---
  {
    topic: 'Kinematics',
    question: 'A car starts from rest and accelerates uniformly at 2.5 m s⁻² for 8.0 s. How far does it travel?',
    options: ['20 m', '40 m', '80 m', '160 m'],
    answer: 'C',
    working: 's = ut + ½at² = 0 + ½ × 2.5 × 8.0² = 80 m. Option D leaves out the ½, and 20 is the final speed in m s⁻¹.',
  },
  {
    topic: 'Kinematics',
    question:
      'A ball is thrown vertically upwards at 14.7 m s⁻¹. Air resistance is negligible. What is the maximum height it reaches above the point of release?',
    options: ['11 m', '15 m', '22 m', '44 m'],
    answer: 'A',
    working: 'At the top v = 0, so 0 = u² - 2gs and s = 14.7² / (2 × 9.81) = 11 m. Option C leaves out the 2.',
  },
  {
    topic: 'Kinematics',
    question:
      'A stone is thrown horizontally at 12 m s⁻¹ from the top of a cliff 20 m high. Air resistance is negligible. How far from the foot of the cliff does it land?',
    options: ['12 m', '24 m', '34 m', '49 m'],
    answer: 'B',
    working:
      'Vertically, 20 = ½ × 9.81 × t², so t = 2.02 s. Horizontally, the velocity is constant: 12 × 2.02 = 24 m. Option D uses t = 2h / g without the square root.',
  },
  // --- Dynamics ---
  {
    topic: 'Dynamics',
    question:
      'A ball of mass 0.15 kg hits a wall at right angles at 12 m s⁻¹ and rebounds at 8.0 m s⁻¹. It is in contact with the wall for 0.050 s. What is the average force on the ball?',
    options: ['12 N', '24 N', '36 N', '60 N'],
    answer: 'D',
    working:
      'The direction reverses, so the change in velocity is 12 + 8.0 = 20 m s⁻¹. F = 0.15 × 20 / 0.050 = 60 N. Option A subtracts the speeds.',
  },
  {
    topic: 'Dynamics',
    question:
      'A trolley of mass 2.0 kg moving at 3.0 m s⁻¹ collides with a stationary trolley of mass 1.0 kg. They stick together. How much kinetic energy is lost?',
    options: ['0', '3.0 J', '6.0 J', '9.0 J'],
    answer: 'B',
    working:
      'Momentum: 2.0 × 3.0 = 3.0 v, so v = 2.0 m s⁻¹. Kinetic energy falls from ½ × 2.0 × 3.0² = 9.0 J to ½ × 3.0 × 2.0² = 6.0 J, a loss of 3.0 J.',
  },
  {
    topic: 'Dynamics',
    question:
      'Two objects collide in an isolated system. Which quantity is conserved in an elastic collision but not in an inelastic collision?',
    options: ['linear momentum', 'mass', 'total kinetic energy', 'total energy'],
    answer: 'C',
    working:
      'Momentum and total energy are conserved in every collision in an isolated system. Only an elastic collision also conserves kinetic energy.',
  },
  {
    topic: 'Dynamics',
    question:
      'A book rests on a table. By Newton’s third law, which force forms a pair with the weight of the book?',
    options: [
      'the contact force of the table on the book',
      'the contact force of the book on the table',
      'the gravitational pull of the book on the Earth',
      'the weight of the table',
    ],
    answer: 'C',
    working:
      'The pair must be the same type of force and act on the other body. Weight is the pull of the Earth on the book, so its pair is the pull of the book on the Earth. Option A has the same size only because the book is in equilibrium.',
  },
  {
    topic: 'Dynamics',
    question:
      'A skydiver falls through air and has not yet reached terminal velocity. What happens to the resultant force on the skydiver, and to the acceleration, as the speed increases?',
    options: [
      'both decrease',
      'both increase',
      'the resultant force is constant and the acceleration decreases',
      'the resultant force decreases and the acceleration is constant',
    ],
    answer: 'A',
    working:
      'Air resistance increases with speed while the weight stays the same, so the resultant force falls. Since F = ma, the acceleration falls with it, reaching zero at terminal velocity.',
  },
  // --- Forces, density and pressure ---
  {
    topic: 'Forces, density and pressure',
    question:
      'A uniform beam of length 6.0 m and weight 150 N is pivoted 1.0 m from its left-hand end. What downward force at the left-hand end holds the beam horizontal?',
    options: ['50 N', '75 N', '150 N', '300 N'],
    answer: 'D',
    working:
      'The weight acts at the centre, 3.0 m from the end and so 2.0 m from the pivot. F × 1.0 = 150 × 2.0, giving F = 300 N. Option B has the distances the wrong way round.',
  },
  {
    topic: 'Forces, density and pressure',
    question:
      'Two parallel forces, each of 5.0 N, act in opposite directions on a rod. The perpendicular distance between them is 0.40 m. What are the resultant force and the torque of the couple?',
    options: ['0 and 2.0 N m', '0 and 4.0 N m', '10 N and 2.0 N m', '10 N and 4.0 N m'],
    answer: 'A',
    working:
      'The forces cancel, so a couple has no resultant force. Torque = one of the forces × perpendicular separation = 5.0 × 0.40 = 2.0 N m. Option B uses both forces.',
  },
  {
    topic: 'Forces, density and pressure',
    question:
      'A cube of side 0.10 m and density 800 kg m⁻³ is held fully submerged in water of density 1000 kg m⁻³, then released. What is the resultant force on it at the instant of release?',
    options: ['2.0 N', '7.8 N', '9.8 N', '18 N'],
    answer: 'A',
    working:
      'Upthrust = ρgV for the water = 1000 × 9.81 × 1.0 × 10⁻³ = 9.81 N. Weight = 800 × 9.81 × 1.0 × 10⁻³ = 7.85 N. The resultant is 2.0 N upwards.',
  },
  // --- Work, energy and power ---
  {
    topic: 'Work, energy and power',
    question:
      'A car travels at a constant speed of 25 m s⁻¹ on a level road. The total resistive force is 600 N. What is the useful output power of the engine?',
    options: ['24 W', '7.5 kW', '15 kW', '30 kW'],
    answer: 'C',
    working: 'At constant speed the driving force equals the resistive force. P = Fv = 600 × 25 = 15 000 W = 15 kW.',
  },
  {
    topic: 'Work, energy and power',
    question:
      'An electric motor lifts a 50 kg load through 12 m in 10 s at constant speed. The input power to the motor is 900 W. What is its efficiency?',
    options: ['24%', '35%', '53%', '65%'],
    answer: 'D',
    working:
      'Useful power = mgh / t = 50 × 9.81 × 12 / 10 = 589 W. Efficiency = 589 / 900 = 65%. Option B is the fraction wasted.',
  },
  {
    topic: 'Work, energy and power',
    question:
      'A car travelling at speed v stops in a distance d when a constant braking force is applied. What is the stopping distance from a speed of 2v with the same braking force?',
    options: ['2d', '4d', '8d', '16d'],
    answer: 'B',
    working: 'The work done by the brakes equals the kinetic energy: Fd = ½mv². With F fixed, d is proportional to v², so doubling v gives 4d.',
  },
  // --- Deformation of solids ---
  {
    topic: 'Deformation of solids',
    question:
      'Wires X and Y are made from the same metal. Y has twice the length and half the diameter of X. The same tension is applied to each, within the limit of proportionality. What is the ratio extension of Y / extension of X?',
    options: ['2', '4', '8', '16'],
    answer: 'C',
    working:
      'x = FL / (AE). The length doubles, and half the diameter gives a quarter of the area, so the ratio is 2 × 4 = 8. Option B halves the area in place of quartering it.',
  },
  {
    topic: 'Deformation of solids',
    question:
      'Two identical springs joined in series extend by a total of x when they support a load. The same springs are then placed side by side in parallel to support the same load. What is the extension now?',
    options: ['x / 4', 'x / 2', '2x', '4x'],
    answer: 'A',
    working:
      'For one spring the extension is W / k. In series the total is 2W / k, and in parallel it is W / 2k. That is a quarter of the series extension.',
  },
  {
    topic: 'Deformation of solids',
    question:
      'A spring obeys Hooke’s law. A force of 6.0 N extends it by 4.0 cm. What is the elastic potential energy stored?',
    options: ['0.12 J', '0.24 J', '12 J', '24 J'],
    answer: 'A',
    working:
      'Energy is the area under the force–extension graph: ½Fx = ½ × 6.0 × 0.040 = 0.12 J. Option B leaves out the ½ and option C leaves the extension in centimetres.',
  },
  // --- Waves ---
  {
    topic: 'Waves',
    question: 'A sound wave has a period of 0.20 ms and a wavelength of 6.8 cm. What is its speed?',
    options: ['0.34 m s⁻¹', '14 m s⁻¹', '34 m s⁻¹', '340 m s⁻¹'],
    answer: 'D',
    working: 'f = 1 / T = 1 / (0.20 × 10⁻³) = 5000 Hz. v = fλ = 5000 × 0.068 = 340 m s⁻¹.',
  },
  {
    topic: 'Waves',
    question:
      'A progressive wave has a wavelength of 0.60 m. What is the phase difference between two points 0.15 m apart along the direction of travel?',
    options: ['45°', '90°', '135°', '180°'],
    answer: 'B',
    working: 'Phase difference = (0.15 / 0.60) × 360° = 90°, a quarter of a cycle.',
  },
  {
    topic: 'Waves',
    question: 'A wave has intensity I. Its amplitude is halved and nothing else changes. What is the new intensity?',
    options: ['I / 4', 'I / 2', 'I / √2', '2I'],
    answer: 'A',
    working: 'Intensity is proportional to amplitude squared, so (½)² = ¼.',
  },
  {
    topic: 'Waves',
    question:
      'A siren emits sound of frequency 500 Hz and moves at 30 m s⁻¹ directly towards a stationary observer. The speed of sound is 330 m s⁻¹. What frequency does the observer hear?',
    options: ['455 Hz', '458 Hz', '545 Hz', '550 Hz'],
    answer: 'D',
    working:
      'f = f_s v / (v - v_s) = 500 × 330 / (330 - 30) = 550 Hz. The source approaches, so the sign is minus and the frequency rises. Option B is for a siren moving away.',
  },
  {
    topic: 'Waves',
    question:
      'Plane-polarised light of intensity I₀ meets a polarising filter. The transmission axis is at 30° to the plane of polarisation. What is the transmitted intensity?',
    options: ['0.25 I₀', '0.50 I₀', '0.75 I₀', '0.87 I₀'],
    answer: 'C',
    working: 'Malus’s law: I = I₀ cos²θ = I₀ cos² 30° = 0.75 I₀. Option D forgets to square the cosine.',
  },
  {
    topic: 'Waves',
    question:
      'An electromagnetic wave in free space has a frequency of 6.0 × 10¹⁴ Hz. In which region of the spectrum is it?',
    options: ['microwave', 'infrared', 'visible', 'ultraviolet'],
    answer: 'C',
    working: 'λ = c / f = 3.00 × 10⁸ / 6.0 × 10¹⁴ = 5.0 × 10⁻⁷ m = 500 nm. Visible light runs from about 400 nm to 700 nm.',
  },
  // --- Superposition ---
  {
    topic: 'Superposition',
    question:
      'Light of wavelength 600 nm passes through two slits 0.40 mm apart. Fringes form on a screen 2.0 m away. What is the distance between adjacent bright fringes?',
    options: ['0.30 mm', '3.0 mm', '6.0 mm', '30 mm'],
    answer: 'B',
    working: 'x = λD / a = 600 × 10⁻⁹ × 2.0 / (0.40 × 10⁻³) = 3.0 × 10⁻³ m = 3.0 mm.',
  },
  {
    topic: 'Superposition',
    question:
      'A string of length 0.90 m is fixed at both ends. It vibrates as a stationary wave with three antinodes. What is the distance between a node and the nearest antinode?',
    options: ['0.15 m', '0.30 m', '0.45 m', '0.60 m'],
    answer: 'A',
    working:
      'Three antinodes means three half-wavelengths in 0.90 m, so λ = 0.60 m. A node and the nearest antinode are λ / 4 = 0.15 m apart. Option B is the distance from node to node.',
  },
  {
    topic: 'Superposition',
    question:
      'Light of wavelength 600 nm falls normally on a diffraction grating with 500 lines per millimetre. How many bright maxima are formed in total?',
    options: ['3', '4', '6', '7'],
    answer: 'D',
    working:
      'd = 1 / (500 × 10³) = 2.0 × 10⁻⁶ m. The greatest order satisfies n ≤ d / λ = 3.3, so n = 3. That is 3 on each side and the central maximum: 7. Option C forgets the centre.',
  },
  {
    topic: 'Superposition',
    question: 'What must be true of two sources of waves for them to be coherent?',
    options: [
      'their amplitudes are equal',
      'their phase difference is constant',
      'their phase difference is zero',
      'their waves are polarised',
    ],
    answer: 'B',
    working:
      'Coherent means a constant phase difference, which also requires the same frequency. The phase difference does not have to be zero, and equal amplitudes only improve the contrast.',
  },
  // --- Electricity ---
  {
    topic: 'Electricity',
    question: 'There is a current of 0.32 A in a wire. How many electrons pass a point in the wire in 50 s?',
    options: ['2.0 × 10¹⁸', '1.0 × 10¹⁹', '4.0 × 10¹⁹', '1.0 × 10²⁰'],
    answer: 'D',
    working: 'Q = It = 0.32 × 50 = 16 C. N = Q / e = 16 / (1.60 × 10⁻¹⁹) = 1.0 × 10²⁰. Option A is the number in one second.',
  },
  {
    topic: 'Electricity',
    question:
      'A copper wire is replaced by one of half the diameter, carrying the same current. By what factor does the average drift speed of the electrons change?',
    options: ['¼', '½', '2', '4'],
    answer: 'D',
    working: 'v = I / (Anq). Half the diameter gives a quarter of the area, so the drift speed is 4 times as large.',
  },
  {
    topic: 'Electricity',
    question: 'Why does the resistance of a filament lamp increase as the current in it increases?',
    options: [
      'its temperature rises, so the lattice ions vibrate more',
      'its temperature rises, so there are fewer free electrons',
      'the free electrons carry less charge',
      'the filament becomes longer and thinner',
    ],
    answer: 'A',
    working:
      'A larger current heats the filament. The ions vibrate with greater amplitude, so the electrons collide with them more often. The number of free electrons in a metal hardly changes.',
  },
  // --- D.C. circuits ---
  {
    topic: 'D.C. circuits',
    question:
      'A battery of e.m.f. 12 V and internal resistance 0.50 Ω is connected to a 5.5 Ω resistor. What is the potential difference across the terminals of the battery?',
    options: ['1.0 V', '11 V', '11.5 V', '12 V'],
    answer: 'B',
    working: 'I = 12 / (5.5 + 0.50) = 2.0 A. V = E - Ir = 12 - 2.0 × 0.50 = 11 V. Option A is the potential difference lost inside the battery.',
  },
  {
    topic: 'D.C. circuits',
    question:
      'A negative temperature coefficient thermistor is in series with a fixed resistor and a battery of negligible internal resistance. The thermistor is heated. What happens to the current, and to the potential difference across the thermistor?',
    options: [
      'current decreases, potential difference decreases',
      'current decreases, potential difference increases',
      'current increases, potential difference decreases',
      'current increases, potential difference increases',
    ],
    answer: 'C',
    working:
      'Heating lowers the thermistor’s resistance, so the total resistance falls and the current rises. The fixed resistor takes a larger share of the e.m.f., leaving less across the thermistor.',
  },
  // --- Particle physics ---
  {
    topic: 'Particle physics',
    question:
      'A uranium nucleus has nucleon number 238 and proton number 92. It emits one α-particle and then two β⁻ particles. What are the nucleon number and proton number of the final nucleus?',
    options: ['234 and 90', '234 and 92', '236 and 92', '238 and 94'],
    answer: 'B',
    working:
      'The α-particle takes away 4 nucleons, 2 of them protons: 234 and 90. Each β⁻ decay raises the proton number by 1 and leaves the nucleon number alone: 234 and 92.',
  },
  {
    topic: 'Particle physics',
    question: 'Which particle is not made of quarks?',
    options: ['antiproton', 'neutron', 'positron', 'π⁺ meson'],
    answer: 'C',
    working:
      'The positron is a lepton, which is a fundamental particle. A neutron is made of three quarks, an antiproton of three antiquarks, and a meson of a quark and an antiquark.',
  },
  {
    topic: 'Particle physics',
    question: 'What happens to a quark in β⁻ decay, and which leptons are emitted?',
    options: [
      'up changes to down; an electron and an antineutrino',
      'up changes to down; a positron and a neutrino',
      'down changes to up; an electron and an antineutrino',
      'down changes to up; a positron and a neutrino',
    ],
    answer: 'C',
    working:
      'A neutron (udd) becomes a proton (uud), so a down quark changes to an up quark. An electron and an electron antineutrino are emitted. Option B describes β⁺ decay.',
  },
];
