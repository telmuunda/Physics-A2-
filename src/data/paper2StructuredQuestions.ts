import type { Paper4Question as StructuredQuestion } from './paper4Types';

/** Original AS questions in syllabus order, marked in the same way as Paper 4. Take g as 9.81 m s⁻². */
export const PAPER_2_QUESTIONS: StructuredQuestion[] = [
  {
    id: 'p2_q1_density',
    topic: 'Quantities and units',
    title: 'Q1. Density of a Wire and its Uncertainty',
    totalMarks: 7,
    context:
      'A student determines the density of a metal wire. The mass is (6.2 ± 0.1) g, the length is (80.0 ± 0.1) cm and the diameter is (1.06 ± 0.02) mm.',
    parts: [
      {
        partId: '(a)',
        questionText: 'Distinguish between precision and accuracy for a set of measurements.',
        marks: 2,
        markScheme:
          'Precision: how close the repeated readings are to each other / size of the spread [B1]\nAccuracy: how close the readings (or their mean) are to the true value [B1].',
        modelAnswer:
          'Precise measurements have a small spread: the repeated readings are close to each other. Accurate measurements are close to the true value.',
        keyPoints: ['close to each other', 'true value'],
        examinerNotes:
          'A set of readings can be precise but not accurate, for example when there is a zero error. Do not define one word by using the other.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Calculate the density of the metal.',
        marks: 2,
        markScheme:
          'Volume = π(d / 2)² L = π × (0.53 × 10⁻³)² × 0.800 = 7.06 × 10⁻⁷ m³ [C1]\nρ = m / V = 6.2 × 10⁻³ / (7.06 × 10⁻⁷) = 8.8 × 10³ kg m⁻³ [A1].',
        modelAnswer:
          'V = π(d / 2)² L = π × (0.53 × 10⁻³)² × 0.800 = 7.06 × 10⁻⁷ m³\nρ = m / V = 6.2 × 10⁻³ / (7.06 × 10⁻⁷) = 8.8 × 10³ kg m⁻³.',
        keyPoints: ['volume = πr²L'],
        examinerNotes: 'Using the diameter as the radius gives an answer 4 times too small. Convert mm, cm and g before substituting.',
        calculatedAnswer: { value: '8.8e3', unit: 'kg m⁻³', tolerance: 0.02, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Calculate the percentage uncertainty in the density.',
        marks: 2,
        markScheme:
          '(0.1 / 6.2) + (0.1 / 80.0) + 2 × (0.02 / 1.06) [C1]\n= 1.6% + 0.1% + 3.8% = 5.5% [A1].',
        modelAnswer:
          'Percentage uncertainties: mass 1.6%, length 0.1%, diameter 1.9%.\nThe diameter is squared, so total = 1.6 + 0.1 + 2 × 1.9 = 5.5%.',
        keyPoints: ['diameter uncertainty doubled', 'percentage uncertainties added'],
        examinerNotes: 'The diameter is squared, so its percentage uncertainty counts twice. Forgetting this gives 3.6%.',
        calculatedAnswer: { value: '5.5', unit: '%', tolerance: 0.04, sf: 2 },
      },
      {
        partId: '(b)(iii)',
        questionText: 'Calculate the absolute uncertainty in the density.',
        marks: 1,
        markScheme: '5.5% of 8.8 × 10³ = 480 kg m⁻³, so ρ = (8.8 ± 0.5) × 10³ kg m⁻³ [A1].',
        modelAnswer: '0.055 × 8.8 × 10³ = 480 kg m⁻³.\nThe density is (8.8 ± 0.5) × 10³ kg m⁻³.',
        keyPoints: ['percentage of the density'],
        examinerNotes:
          'When you quote the final value, give the uncertainty to one significant figure and the density to the same decimal place.',
        calculatedAnswer: { value: '480', unit: 'kg m⁻³', tolerance: 0.06, sf: 2 },
      },
    ],
  },
  {
    id: 'p2_q2_projectile',
    topic: 'Kinematics',
    title: 'Q2. Ball Thrown from a Cliff',
    totalMarks: 9,
    context:
      'A ball is thrown from the top of a cliff with a velocity of 18.0 m s⁻¹ at 35.0° above the horizontal. It lands in the sea, 15.0 m below the point of release. Air resistance is negligible.',
    parts: [
      {
        partId: '(a)',
        questionText: 'Define acceleration.',
        marks: 1,
        markScheme: 'Rate of change of velocity [B1].',
        modelAnswer: 'Acceleration is the rate of change of velocity.',
        keyPoints: ['rate of change of velocity', 'change in velocity / time'],
        examinerNotes: '“Rate of change of speed” does not earn the mark, because acceleration is a vector. “Change in velocity per unit time” earns it, so give yourself the mark if you wrote that.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Calculate the vertical component of the initial velocity.',
        marks: 1,
        markScheme: '18.0 sin 35.0° = 10.3 m s⁻¹ [A1].',
        modelAnswer: 'Vertical component = 18.0 × sin 35.0° = 10.3 m s⁻¹.',
        keyPoints: ['18.0 sin 35.0°'],
        examinerNotes: 'The angle is measured from the horizontal, so the vertical component uses sine. Check that the calculator is in degrees.',
        calculatedAnswer: { value: '10.3', unit: 'm s⁻¹', tolerance: 0.01, sf: 3 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Calculate the time taken for the ball to reach the sea.',
        marks: 3,
        markScheme:
          's = ut + ½at² with consistent signs: -15.0 = 10.3t - ½ × 9.81t² [C1]\nCorrect method for the quadratic, or v² = u² + 2as giving v = 20.0 m s⁻¹ downwards [C1]\nt = 3.09 s [A1].',
        modelAnswer:
          'Take upwards as positive.\nv² = u² + 2as = 10.3² + 2 × (-9.81) × (-15.0), so v = 20.0 m s⁻¹ downwards\nt = (v - u) / a = (-20.0 - 10.3) / (-9.81) = 3.09 s.',
        keyPoints: ['displacement is negative', 'equation of motion used with consistent signs'],
        examinerNotes: 'The displacement is -15.0 m when upwards is positive. Mixing the signs gives 0.99 s, which is the other root with its sign lost.',
        calculatedAnswer: { value: '3.09', unit: 's', tolerance: 0.015, sf: 3 },
      },
      {
        partId: '(b)(iii)',
        questionText: 'Calculate the horizontal distance travelled by the ball.',
        marks: 2,
        markScheme: 'Horizontal velocity = 18.0 cos 35.0° = 14.7 m s⁻¹ [C1]\nDistance = 14.7 × 3.09 = 45.6 m [A1].',
        modelAnswer: 'Horizontal velocity = 18.0 × cos 35.0° = 14.7 m s⁻¹, and it is constant.\nDistance = 14.7 × 3.09 = 45.6 m.',
        keyPoints: ['horizontal velocity constant'],
        examinerNotes: 'There is no horizontal acceleration, so use distance = speed × time.',
        calculatedAnswer: { value: '45.6', unit: 'm', tolerance: 0.015, sf: 3 },
      },
      {
        partId: '(c)',
        questionText:
          'In practice, air resistance is not negligible. State and explain its effect on the horizontal distance travelled.',
        marks: 2,
        markScheme:
          'Air resistance opposes the motion, so the horizontal velocity decreases [B1]\nThe horizontal distance decreases [B1].',
        modelAnswer:
          'Air resistance opposes the motion, so the horizontal component of velocity decreases during the flight. The horizontal distance decreases.',
        keyPoints: ['horizontal velocity decreases', 'distance decreases'],
        examinerNotes: '“State and explain” needs both: the effect, and the reason for it.',
      },
    ],
  },
  {
    id: 'p2_q3_collision',
    topic: 'Dynamics',
    title: 'Q3. Collision Between Two Trolleys',
    totalMarks: 10,
    context:
      'Trolley A, of mass 0.60 kg, moves to the right at 4.0 m s⁻¹ along a frictionless track. Trolley B, of mass 0.40 kg, moves to the left at 2.5 m s⁻¹. They collide. Afterwards B moves to the right at 3.2 m s⁻¹.',
    parts: [
      {
        partId: '(a)',
        questionText: 'State the principle of conservation of momentum.',
        marks: 2,
        markScheme:
          'The total momentum of a system is constant / total momentum before = total momentum after [M1]\nprovided no resultant external force acts on the system [A1].',
        modelAnswer: 'The total momentum of a system remains constant, provided that no resultant external force acts on it.',
        keyPoints: ['total momentum', 'no external force'],
        examinerNotes: 'The condition carries its own mark. “Isolated system” is accepted in its place, so give yourself that mark if you wrote it.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Calculate the velocity of trolley A after the collision.',
        marks: 2,
        markScheme:
          '(0.60 × 4.0) - (0.40 × 2.5) = 0.60v + (0.40 × 3.2) [C1]\nv = 0.20 m s⁻¹ (to the right) [A1].',
        modelAnswer:
          'Take right as positive.\n(0.60 × 4.0) - (0.40 × 2.5) = 0.60v + (0.40 × 3.2)\n1.40 = 0.60v + 1.28\nv = 0.20 m s⁻¹ to the right.',
        keyPoints: ['momentum before = momentum after'],
        examinerNotes: 'Trolley B moves to the left at first, so its momentum is negative. Adding it gives 3.5 m s⁻¹.',
        calculatedAnswer: { value: '0.20', unit: 'm s⁻¹', tolerance: 0.03, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Calculate the total kinetic energy before and after the collision. Use your values to state whether the collision is elastic or inelastic.',
        marks: 2,
        markScheme:
          'Kinetic energy before = 4.8 + 1.25 = 6.05 J and after = 0.012 + 2.05 = 2.06 J [M1]\nKinetic energy decreases, so the collision is inelastic [A1].',
        modelAnswer:
          'Before: ½ × 0.60 × 4.0² + ½ × 0.40 × 2.5² = 6.05 J\nAfter: ½ × 0.60 × 0.20² + ½ × 0.40 × 3.2² = 2.06 J\nThe total kinetic energy decreases, so the collision is inelastic.',
        keyPoints: ['kinetic energy before and after', 'inelastic'],
        examinerNotes: 'A conclusion without numbers does not earn the marks. Comparing relative speeds of approach (6.5) and separation (3.0) also works when the question allows it.',
      },
      {
        partId: '(c)(i)',
        questionText: 'The trolleys are in contact for 0.080 s. Calculate the average resultant force on trolley B.',
        marks: 2,
        markScheme: 'F = Δp / Δt = 0.40 × (3.2 + 2.5) / 0.080 [C1]\n= 29 N [A1].',
        modelAnswer: 'Δp = 0.40 × (3.2 - (-2.5)) = 2.28 N s\nF = Δp / Δt = 2.28 / 0.080 = 29 N.',
        keyPoints: ['force = rate of change of momentum'],
        examinerNotes: 'The direction of B reverses, so the two speeds add. Subtracting them gives 3.5 N.',
        calculatedAnswer: { value: '29', unit: 'N', tolerance: 0.03, sf: 2 },
      },
      {
        partId: '(c)(ii)',
        questionText: 'Compare the force on trolley A with the force on trolley B during the collision.',
        marks: 2,
        markScheme: 'Equal in magnitude [B1]\nOpposite in direction [B1].',
        modelAnswer: 'By Newton’s third law, the two forces are equal in magnitude and opposite in direction.',
        keyPoints: ['equal', 'opposite'],
        examinerNotes: 'The masses are different, but the forces are not. Only the accelerations differ.',
      },
    ],
  },
  {
    id: 'p2_q4_beam',
    topic: 'Forces, density and pressure',
    title: 'Q4. Beam Supported by a Cable',
    totalMarks: 9,
    context:
      'A uniform beam of length 2.4 m and weight 80 N is hinged to a vertical wall. It is held horizontal by a cable from its far end to a point on the wall above the hinge. The cable makes an angle of 40° with the beam. A sign of weight 120 N hangs from the far end of the beam.',
    parts: [
      {
        partId: '(a)',
        questionText: 'State the two conditions for an object to be in equilibrium.',
        marks: 2,
        markScheme: 'The resultant force is zero [B1]\nThe resultant moment (torque) about any point is zero [B1].',
        modelAnswer: 'The resultant force on the object is zero, and the resultant moment about any point is zero.',
        keyPoints: ['resultant force', 'resultant moment'],
        examinerNotes: '“Forces are balanced” is too vague. Write “resultant force” and “resultant moment”. “Resultant torque” earns the same mark.',
      },
      {
        partId: '(b)(i)',
        questionText: 'By taking moments about the hinge, calculate the tension in the cable.',
        marks: 3,
        markScheme:
          'Moment of the tension = T sin 40° × 2.4 [C1]\nT sin 40° × 2.4 = (80 × 1.2) + (120 × 2.4) [C1]\nT = 250 N [A1].',
        modelAnswer:
          'Taking moments about the hinge:\nT sin 40° × 2.4 = (80 × 1.2) + (120 × 2.4) = 384 N m\nT = 384 / (2.4 sin 40°) = 250 N.',
        keyPoints: ['moment of tension = T sin 40° × 2.4', 'weight of beam acts at centre'],
        examinerNotes: 'The weight of a uniform beam acts at its centre, 1.2 m from the hinge. Use the component of the tension perpendicular to the beam.',
        calculatedAnswer: { value: '250', unit: 'N', tolerance: 0.02, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Calculate the horizontal component of the force exerted by the hinge on the beam.',
        marks: 2,
        markScheme: 'Horizontal forces balance: H = T cos 40° [C1]\n= 249 cos 40° = 190 N [A1].',
        modelAnswer: 'The resultant horizontal force is zero, so H = T cos 40° = 249 × cos 40° = 190 N.',
        keyPoints: ['horizontal forces balance'],
        examinerNotes: 'The force acts away from the wall, opposing the horizontal pull of the cable.',
        calculatedAnswer: { value: '190', unit: 'N', tolerance: 0.025, sf: 2 },
      },
      {
        partId: '(c)',
        questionText: 'The sign is later lowered into water. Explain the origin of the upthrust on it.',
        marks: 2,
        markScheme:
          'Pressure in the water increases with depth [B1]\nso the upward force on the bottom surface is greater than the downward force on the top surface [B1].',
        modelAnswer:
          'The pressure in the water increases with depth, so the upward force on the bottom of the sign is greater than the downward force on the top. The difference is the upthrust.',
        keyPoints: ['pressure increases with depth', 'forces on bottom and top'],
        examinerNotes: 'The question asks for the origin. Quoting F = ρgV states the size of the upthrust and does not explain it.',
      },
    ],
  },
  {
    id: 'p2_q5_crate',
    topic: 'Work, energy and power',
    title: 'Q5. Crate Pulled up a Slope',
    totalMarks: 8,
    context:
      'A motor pulls a crate of mass 45 kg up a slope at a constant speed of 1.6 m s⁻¹, using a cable parallel to the slope. The slope is at 12° to the horizontal. A frictional force of 70 N acts on the crate.',
    parts: [
      {
        partId: '(a)',
        questionText: 'Define power.',
        marks: 1,
        markScheme: 'Work done per unit time [B1].',
        modelAnswer: 'Power is the work done per unit time.',
        keyPoints: ['work done per unit time', 'rate of work'],
        examinerNotes: '“Energy used in a certain time” does not earn the mark. It must be a rate, or per unit time. “Work done divided by time taken” earns it, so give yourself the mark if you wrote that.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Calculate the tension in the cable.',
        marks: 2,
        markScheme: 'T = mg sin 12° + 70 [C1]\n= (45 × 9.81 × sin 12°) + 70 = 160 N [A1].',
        modelAnswer: 'The speed is constant, so the resultant force along the slope is zero.\nT = mg sin 12° + 70 = 91.8 + 70 = 160 N.',
        keyPoints: ['resultant force is zero'],
        examinerNotes: 'Both the component of weight and the friction act down the slope.',
        calculatedAnswer: { value: '160', unit: 'N', tolerance: 0.02, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Calculate the output power of the motor.',
        marks: 2,
        markScheme: 'P = Fv = 162 × 1.6 [C1]\n= 260 W [A1].',
        modelAnswer: 'P = Fv = 162 × 1.6 = 260 W.',
        keyPoints: ['power = force × velocity'],
        examinerNotes: 'Use the tension, not the weight: the cable moves along the slope.',
        calculatedAnswer: { value: '260', unit: 'W', tolerance: 0.02, sf: 2 },
      },
      {
        partId: '(b)(iii)',
        questionText: 'The efficiency of the motor is 72%. Calculate its input power.',
        marks: 2,
        markScheme: 'Input power = useful output power / efficiency = 259 / 0.72 [C1]\n= 360 W [A1].',
        modelAnswer: 'Efficiency = useful output power / input power\nInput power = 259 / 0.72 = 360 W.',
        keyPoints: ['efficiency = output power / input power'],
        examinerNotes: 'The input must be larger than the output. Multiplying by 0.72 gives 190 W, which cannot be right.',
        calculatedAnswer: { value: '360', unit: 'W', tolerance: 0.02, sf: 2 },
      },
      {
        partId: '(c)',
        questionText:
          'Explain why the output power of the motor is greater than the rate of gain of gravitational potential energy of the crate.',
        marks: 1,
        markScheme: 'Work is also done against friction (energy is transferred to thermal energy) [B1].',
        modelAnswer: 'Work is done against friction as well as against gravity, and this energy becomes thermal energy.',
        keyPoints: ['work against friction', 'friction (heat)'],
        examinerNotes: 'The kinetic energy is constant here, so it cannot account for the difference.',
      },
    ],
  },
  {
    id: 'p2_q6_wire',
    topic: 'Deformation of solids',
    title: 'Q6. Stretching a Steel Wire',
    totalMarks: 9,
    context:
      'A steel wire of length 2.50 m and diameter 0.56 mm hangs vertically and supports a load of 85 N. The Young modulus of steel is 2.0 × 10¹¹ Pa. The wire does not pass its limit of proportionality.',
    parts: [
      {
        partId: '(a)',
        questionText: 'Define the Young modulus.',
        marks: 1,
        markScheme: 'Stress / strain (ratio of tensile stress to tensile strain) [B1].',
        modelAnswer: 'The Young modulus is the ratio of stress to strain.',
        keyPoints: ['stress/strain'],
        examinerNotes: 'Say that it is a ratio. “Stress over strain” is accepted, but “stress and strain” is not.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Calculate the stress in the wire.',
        marks: 2,
        markScheme: 'A = π × (0.28 × 10⁻³)² = 2.46 × 10⁻⁷ m² [C1]\nσ = F / A = 85 / (2.46 × 10⁻⁷) = 3.5 × 10⁸ Pa [A1].',
        modelAnswer: 'A = π(d / 2)² = π × (0.28 × 10⁻³)² = 2.46 × 10⁻⁷ m²\nσ = F / A = 85 / (2.46 × 10⁻⁷) = 3.5 × 10⁸ Pa.',
        keyPoints: ['stress = force / area'],
        examinerNotes: 'Halve the diameter before squaring, and square the 10⁻³ as well.',
        calculatedAnswer: { value: '3.5e8', unit: 'Pa', tolerance: 0.025, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Calculate the extension of the wire.',
        marks: 2,
        markScheme: 'Strain = σ / E = 3.45 × 10⁸ / (2.0 × 10¹¹) = 1.73 × 10⁻³ [C1]\nx = 1.73 × 10⁻³ × 2.50 = 4.3 × 10⁻³ m [A1].',
        modelAnswer: 'Strain = σ / E = 3.45 × 10⁸ / (2.0 × 10¹¹) = 1.73 × 10⁻³\nx = strain × L = 1.73 × 10⁻³ × 2.50 = 4.3 × 10⁻³ m.',
        keyPoints: ['strain = extension / length'],
        examinerNotes: 'Strain has no unit. The extension does.',
        calculatedAnswer: { value: '4.3e-3', unit: 'm', tolerance: 0.025, sf: 2 },
      },
      {
        partId: '(b)(iii)',
        questionText: 'Calculate the elastic potential energy stored in the wire.',
        marks: 2,
        markScheme: 'E = ½Fx = ½ × 85 × 4.3 × 10⁻³ [C1]\n= 0.18 J [A1].',
        modelAnswer: 'E = ½Fx = ½ × 85 × 4.3 × 10⁻³ = 0.18 J.',
        keyPoints: ['area under force-extension graph'],
        examinerNotes: 'Leaving out the ½ gives 0.37 J. That is the loss of potential energy of the load, not the energy stored.',
        calculatedAnswer: { value: '0.18', unit: 'J', tolerance: 0.045, sf: 2 },
      },
      {
        partId: '(c)',
        questionText: 'Distinguish between elastic deformation and plastic deformation.',
        marks: 2,
        markScheme:
          'Elastic: the object returns to its original length (shape) when the load is removed [B1]\nPlastic: the object is permanently deformed when the load is removed [B1].',
        modelAnswer:
          'After elastic deformation, the wire returns to its original length when the load is removed. After plastic deformation, there is a permanent extension when the load is removed.',
        keyPoints: ['returns to original', 'permanent'],
        examinerNotes: 'Both statements need “when the load is removed”. Elastic does not mean the same as obeying Hooke’s law.',
      },
    ],
  },
  {
    id: 'p2_q7_interference',
    topic: 'Waves and superposition',
    title: 'Q7. Double-slit Interference and a Resonance Tube',
    totalMarks: 10,
    context:
      'Laser light of wavelength 633 nm is incident normally on two narrow slits 0.45 mm apart. Interference fringes are seen on a screen 1.80 m from the slits.',
    parts: [
      {
        partId: '(a)',
        questionText: 'State what is meant by coherent sources.',
        marks: 1,
        markScheme: 'Constant phase difference (between the waves from the sources) [B1].',
        modelAnswer: 'Sources that emit waves with a constant phase difference.',
        keyPoints: ['constant phase difference', 'fixed phase difference'],
        examinerNotes: '“In phase” is not enough, and “same frequency” alone is not enough.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Calculate the separation of adjacent bright fringes.',
        marks: 2,
        markScheme: 'x = λD / a = 633 × 10⁻⁹ × 1.80 / (0.45 × 10⁻³) [C1]\n= 2.5 × 10⁻³ m [A1].',
        modelAnswer: 'x = λD / a = 633 × 10⁻⁹ × 1.80 / (0.45 × 10⁻³) = 2.5 × 10⁻³ m.',
        keyPoints: ['fringe separation = λD / a'],
        examinerNotes: 'Power-of-ten errors are the most common: nano is 10⁻⁹ and milli is 10⁻³.',
        calculatedAnswer: { value: '2.5e-3', unit: 'm', tolerance: 0.02, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Explain how a dark fringe is formed.',
        marks: 3,
        markScheme:
          'Path difference is an odd number of half wavelengths / (n + ½)λ [B1]\nThe waves arrive in antiphase / phase difference 180° [B1]\nDestructive interference occurs (resultant amplitude is zero or a minimum) [B1].',
        modelAnswer:
          'Light from the two slits overlaps at the screen. At a dark fringe the path difference is an odd number of half wavelengths, so the waves arrive in antiphase. Destructive interference gives a minimum resultant amplitude.',
        keyPoints: ['path difference half wavelength', 'antiphase', 'destructive interference'],
        examinerNotes: '“Out of phase” is not enough for antiphase. Give the path difference and the phase difference, and do not mix the two up. A path difference of (n + ½)λ and a phase difference of 180° earn the same marks, so give yourself those marks if you wrote them that way.',
      },
      {
        partId: '(b)(iii)',
        questionText:
          'The amplitude of the light from one slit is reduced. The other is unchanged. State whether the intensity increases, decreases or stays the same for the bright fringes, and for the dark fringes.',
        marks: 2,
        markScheme: 'Bright fringes: the intensity decreases [B1]\nDark fringes: the intensity increases (they are no longer completely dark) [B1].',
        modelAnswer: 'The intensity of the bright fringes decreases. The intensity of the dark fringes increases, because the two amplitudes no longer cancel completely.',
        keyPoints: ['bright: decreases', 'dark: increases'],
        examinerNotes: 'Answer with “increases” or “decreases”, as the question asks. The separation does not change, because λ, D and a are the same.',
      },
      {
        partId: '(c)',
        questionText:
          'In another experiment, a loudspeaker is held above a tube closed at one end, with an air column of length 0.34 m. Calculate the lowest frequency at which a stationary wave forms. The speed of sound is 340 m s⁻¹, and end effects are negligible.',
        marks: 2,
        markScheme: 'Length = λ / 4, so λ = 1.36 m [C1]\nf = v / λ = 340 / 1.36 = 250 Hz [A1].',
        modelAnswer: 'There is a node at the closed end and an antinode at the open end, so L = λ / 4 and λ = 4 × 0.34 = 1.36 m.\nf = v / λ = 340 / 1.36 = 250 Hz.',
        keyPoints: ['length = quarter wavelength'],
        examinerNotes: 'A tube closed at one end holds a quarter of a wavelength at its lowest frequency. Using half gives 500 Hz.',
        calculatedAnswer: { value: '250', unit: 'Hz', tolerance: 0.02, sf: 2 },
      },
    ],
  },
  {
    id: 'p2_q8_circuit',
    topic: 'Electricity and D.C. circuits',
    title: 'Q8. Battery with Internal Resistance',
    totalMarks: 10,
    context:
      'A battery of e.m.f. 12 V and internal resistance 0.80 Ω is connected to a 4.0 Ω resistor. This is in series with a parallel combination of a 6.0 Ω resistor and a 12 Ω resistor.',
    parts: [
      {
        partId: '(a)',
        questionText: 'Define the potential difference across a component.',
        marks: 1,
        markScheme: 'Energy transferred (from electrical to other forms) per unit charge [B1].',
        modelAnswer: 'The energy transferred per unit charge as charge passes through the component.',
        keyPoints: ['energy transferred per unit charge', 'energy converted per unit charge'],
        examinerNotes: 'It must be per unit charge. “The energy of a coulomb of charge” does not earn the mark.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Calculate the current in the battery.',
        marks: 3,
        markScheme:
          'Parallel combination: (1 / 6.0 + 1 / 12)⁻¹ = 4.0 Ω [C1]\nTotal resistance = 4.0 + 4.0 + 0.80 = 8.8 Ω [C1]\nI = 12 / 8.8 = 1.4 A [A1].',
        modelAnswer:
          'Parallel combination: 1 / R = 1 / 6.0 + 1 / 12, so R = 4.0 Ω\nTotal resistance = 4.0 + 4.0 + 0.80 = 8.8 Ω\nI = E / R = 12 / 8.8 = 1.36 A = 1.4 A.',
        keyPoints: ['parallel combination 4.0 Ω', 'total resistance includes internal resistance'],
        examinerNotes: 'The e.m.f. drives current through the internal resistance too. Leaving it out gives 1.5 A.',
        calculatedAnswer: { value: '1.4', unit: 'A', tolerance: 0.03, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'Calculate the terminal potential difference of the battery.',
        marks: 2,
        markScheme: 'V = E - Ir = 12 - (1.36 × 0.80) [C1]\n= 11 V [A1].',
        modelAnswer: 'V = E - Ir = 12 - (1.36 × 0.80) = 10.9 V = 11 V.',
        keyPoints: ['lost volts subtracted from emf'],
        examinerNotes: 'As a check, the current in the external 8.0 Ω gives the same value: 1.36 × 8.0 = 10.9 V.',
        calculatedAnswer: { value: '11', unit: 'V', tolerance: 0.015, sf: 2 },
      },
      {
        partId: '(b)(iii)',
        questionText: 'Calculate the current in the 6.0 Ω resistor.',
        marks: 2,
        markScheme: 'Potential difference across the parallel combination = 1.36 × 4.0 = 5.45 V [C1]\nI = 5.45 / 6.0 = 0.91 A [A1].',
        modelAnswer: 'V across the parallel combination = 1.36 × 4.0 = 5.45 V\nI = 5.45 / 6.0 = 0.91 A.',
        keyPoints: ['potential difference across parallel combination'],
        examinerNotes: 'The smaller resistance takes the larger current: two thirds of the total, not one third.',
        calculatedAnswer: { value: '0.91', unit: 'A', tolerance: 0.025, sf: 2 },
      },
      {
        partId: '(c)',
        questionText: 'The 12 Ω resistor is removed from the circuit. Explain why the terminal potential difference increases.',
        marks: 2,
        markScheme:
          'The total resistance increases, so the current decreases [B1]\nThe potential difference across the internal resistance decreases (V = E - Ir) [B1].',
        modelAnswer:
          'The total resistance increases, so the current decreases. The potential difference across the internal resistance is smaller, so more of the e.m.f. appears across the terminals.',
        keyPoints: ['current decreases', 'potential difference in internal resistance'],
        examinerNotes: 'Removing a resistor in parallel raises the resistance. Explain through the current and the internal resistance. “Lost volts” means the potential difference across the internal resistance, so give yourself that mark if you wrote it.',
      },
    ],
  },
  {
    id: 'p2_q9_particles',
    topic: 'Particle physics',
    title: 'Q9. Alpha Scattering and Beta Decay',
    totalMarks: 7,
    context:
      'A nucleus of fluorine-18 has nucleon number 18 and proton number 9. It decays by emitting a β⁺ particle, forming a nucleus X.',
    parts: [
      {
        partId: '(a)',
        questionText:
          'When α-particles are fired at thin gold foil, most pass straight through and a very small number are deflected by more than 90°. State what each observation shows about the atom.',
        marks: 2,
        markScheme:
          'Most pass straight through: the atom is mostly empty space [B1]\nA few are deflected by more than 90°: the mass and charge are concentrated in a very small nucleus [B1].',
        modelAnswer:
          'Most pass straight through because the atom is mostly empty space. A very small number are deflected by more than 90° because the charge and most of the mass are concentrated in a very small nucleus.',
        keyPoints: ['empty space', 'small nucleus'],
        examinerNotes: 'Match each conclusion to its observation. The large angles need a nucleus that is small, charged and massive.',
      },
      {
        partId: '(b)(i)',
        questionText: 'Determine the number of neutrons in nucleus X.',
        marks: 1,
        markScheme: 'Nucleon number 18 and proton number 8, so 10 neutrons [A1].',
        modelAnswer: 'In β⁺ decay the proton number falls by 1 and the nucleon number is unchanged.\nNumber of neutrons = 18 - 8 = 10.',
        keyPoints: ['proton number falls'],
        examinerNotes: 'A proton changes into a neutron, so the number of neutrons rises from 9 to 10.',
        calculatedAnswer: { value: '10', unit: '', tolerance: 0.001, sf: 2 },
      },
      {
        partId: '(b)(ii)',
        questionText: 'One quark changes flavour during this decay. State the flavour of the quark that is formed.',
        marks: 1,
        markScheme: 'Down (an up quark changes to a down quark) [B1].',
        modelAnswer: 'Down. An up quark changes into a down quark.',
        keyPoints: ['down'],
        examinerNotes: 'A proton (uud) becomes a neutron (udd). Check the direction: β⁻ decay is the other way round.',
      },
      {
        partId: '(c)(i)',
        questionText: 'Explain why the β⁺ particles are emitted with a range of kinetic energies.',
        marks: 2,
        markScheme: 'A neutrino is also emitted [B1]\nThe energy released is shared between the β⁺ particle and the neutrino [B1].',
        modelAnswer: 'A neutrino is emitted in each decay. The energy released is shared between the β⁺ particle and the neutrino in varying proportions.',
        keyPoints: ['a neutrino', 'energy shared'],
        examinerNotes: 'For β⁺ decay it is a neutrino. An antineutrino goes with β⁻ decay.',
      },
      {
        partId: '(c)(ii)',
        questionText: 'State the name of the group of fundamental particles to which the β⁺ particle belongs.',
        marks: 1,
        markScheme: 'Leptons [B1].',
        modelAnswer: 'Leptons.',
        keyPoints: ['leptons'],
        examinerNotes: '“Antimatter” is true but is not the name of the group.',
      },
    ],
  },
];
