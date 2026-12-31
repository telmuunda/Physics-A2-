import React, { useMemo, useState } from 'react';
import { MathTex } from '../MathTex';
import { Button, PageHeader, SearchField, Select, Sheet } from '../ui';

interface FormulaSymbol {
  /** LaTeX, for display. */
  tex: string;
  /** The same symbols as someone would type them, for search. */
  typed: string[];
  meaning: string;
  unit: string;
}

interface Formula {
  id: string;
  topic: string;
  name: string;
  /** One LaTeX string per line. */
  equations: string[];
  symbols: FormulaSymbol[];
  /** Maths goes between dollar signs. */
  note: string;
}

const FORMULAE: Formula[] = [
  {
    id: 'f_grav_force',
    topic: 'Gravitational Fields',
    name: 'Newton’s law of gravitation',
    equations: ['F = \\frac{G M m}{r^2}'],
    symbols: [
      { tex: 'F', typed: ['F'], meaning: 'Gravitational attraction force', unit: 'N' },
      { tex: 'G', typed: ['G'], meaning: 'Gravitational constant (6.67 × 10⁻¹¹)', unit: 'N m² kg⁻²' },
      { tex: 'M,\\; m', typed: ['M', 'm'], meaning: 'Point masses', unit: 'kg' },
      { tex: 'r', typed: ['r'], meaning: 'Separation between centres of masses', unit: 'm' },
    ],
    note: 'Only valid for point masses, or spherical masses where the separation $r$ is measured between their centres.',
  },
  {
    id: 'f_grav_potential',
    topic: 'Gravitational Fields',
    name: 'Gravitational potential',
    equations: ['\\phi = -\\frac{G M}{r}'],
    symbols: [
      { tex: '\\phi \\text{ or } V_g', typed: ['φ', 'Vg'], meaning: 'Gravitational potential', unit: 'J kg⁻¹' },
      { tex: 'G', typed: ['G'], meaning: 'Gravitational constant (6.67 × 10⁻¹¹)', unit: 'N m² kg⁻²' },
      { tex: 'M', typed: ['M'], meaning: 'Mass creating the field', unit: 'kg' },
      { tex: 'r', typed: ['r'], meaning: 'Distance from centre of mass', unit: 'm' },
    ],
    note: 'Always negative. It is defined to be zero at infinity, and the field is attractive, so energy is released as a mass moves in from infinity.',
  },
  {
    id: 'f_orbital_period',
    topic: 'Circular Motion & Gravitation',
    name: 'Kepler’s third law (circular orbit)',
    equations: ['T^2 = \\frac{4\\pi^2}{G M} r^3'],
    symbols: [
      { tex: 'T', typed: ['T'], meaning: 'Orbital period', unit: 's' },
      { tex: 'r', typed: ['r'], meaning: 'Orbital radius', unit: 'm' },
      { tex: 'G', typed: ['G'], meaning: 'Gravitational constant (6.67 × 10⁻¹¹)', unit: 'N m² kg⁻²' },
      { tex: 'M', typed: ['M'], meaning: 'Mass of central body', unit: 'kg' },
    ],
    note: 'Derived by equating the gravitational force $GMm/r^2$ to the centripetal force $mr\\omega^2$, with $\\omega = 2\\pi/T$.',
  },
  {
    id: 'f_shm_acceleration',
    topic: 'Oscillations',
    name: 'Defining equation of simple harmonic motion',
    equations: ['a = -\\omega^2 x'],
    symbols: [
      { tex: 'a', typed: ['a'], meaning: 'Acceleration', unit: 'm s⁻²' },
      { tex: '\\omega', typed: ['ω'], meaning: 'Angular frequency (2πf)', unit: 'rad s⁻¹' },
      { tex: 'x', typed: ['x'], meaning: 'Displacement from equilibrium', unit: 'm' },
    ],
    note: 'The negative sign shows that acceleration is always in the opposite direction to displacement, towards equilibrium.',
  },
  {
    id: 'f_shm_velocity',
    topic: 'Oscillations',
    name: 'Velocity at any displacement in SHM',
    equations: ['v = \\pm\\omega \\sqrt{x_0^2 - x^2}'],
    symbols: [
      { tex: 'v', typed: ['v'], meaning: 'Velocity', unit: 'm s⁻¹' },
      { tex: '\\omega', typed: ['ω'], meaning: 'Angular frequency (2πf)', unit: 'rad s⁻¹' },
      { tex: 'x_0', typed: ['x₀'], meaning: 'Amplitude', unit: 'm' },
      { tex: 'x', typed: ['x'], meaning: 'Current displacement', unit: 'm' },
    ],
    note: 'The maximum velocity $v_{\\text{max}} = \\omega x_0$ occurs at the equilibrium position, $x = 0$.',
  },
  {
    id: 'f_first_law',
    topic: 'Thermal Physics',
    name: 'First law of thermodynamics',
    equations: ['\\Delta U = q + w'],
    symbols: [
      { tex: '\\Delta U', typed: ['ΔU', 'U'], meaning: 'Increase in internal energy', unit: 'J' },
      { tex: 'q', typed: ['q'], meaning: 'Thermal energy transferred to the system', unit: 'J' },
      { tex: 'w', typed: ['w'], meaning: 'Work done on the system (w = −pΔV for expansion)', unit: 'J' },
    ],
    note: 'Watch the sign. If the system expands, it does work on its surroundings, so the work done on the system, $w$, is negative.',
  },
  {
    id: 'f_kinetic_gas',
    topic: 'Ideal Gases',
    name: 'Mean translational kinetic energy of a molecule',
    equations: ['\\langle E_k \\rangle = \\tfrac{1}{2}m\\langle c^2 \\rangle = \\tfrac{3}{2} k T'],
    symbols: [
      { tex: 'E_k', typed: ['Ek'], meaning: 'Mean translational kinetic energy', unit: 'J' },
      { tex: 'm', typed: ['m'], meaning: 'Mass of one molecule', unit: 'kg' },
      { tex: '\\langle c^2 \\rangle', typed: ['c', 'c²'], meaning: 'Mean-square speed of the molecules', unit: 'm² s⁻²' },
      { tex: 'k', typed: ['k'], meaning: 'Boltzmann constant (1.38 × 10⁻²³)', unit: 'J K⁻¹' },
      { tex: 'T', typed: ['T'], meaning: 'Thermodynamic temperature', unit: 'K' },
    ],
    note: 'Temperature is a direct measure of the average kinetic energy of the molecules, whatever the gas.',
  },
  {
    id: 'f_cap_discharge',
    topic: 'Capacitance',
    name: 'Exponential discharge',
    equations: ['x = x_0\\, e^{-t/RC}'],
    symbols: [
      { tex: 'x', typed: ['x', 'Q', 'V', 'I'], meaning: 'Charge Q, voltage V or current I at time t', unit: 'C, V, A' },
      { tex: 'x_0', typed: ['x₀'], meaning: 'Initial value', unit: 'C, V, A' },
      { tex: 't', typed: ['t'], meaning: 'Time since the discharge began', unit: 's' },
      { tex: 'R', typed: ['R'], meaning: 'Resistance the capacitor discharges through', unit: 'Ω' },
      { tex: 'C', typed: ['C'], meaning: 'Capacitance', unit: 'F' },
      { tex: 'RC', typed: ['RC', 'τ'], meaning: 'Time constant τ', unit: 's' },
    ],
    note: 'Taking natural logs gives $\\ln V = \\ln V_0 - t/RC$, so a graph of $\\ln V$ against $t$ is a straight line of gradient $-1/RC$.',
  },
  {
    id: 'f_hall_voltage',
    topic: 'Magnetic Fields',
    name: 'Hall voltage across a semiconductor slice',
    equations: ['V_H = \\frac{B I}{n t q}'],
    symbols: [
      { tex: 'V_H', typed: ['VH'], meaning: 'Hall voltage', unit: 'V' },
      { tex: 'B', typed: ['B'], meaning: 'Magnetic flux density', unit: 'T' },
      { tex: 'I', typed: ['I'], meaning: 'Current through slice', unit: 'A' },
      { tex: 'n', typed: ['n'], meaning: 'Number density of charge carriers', unit: 'm⁻³' },
      { tex: 't', typed: ['t'], meaning: 'Thickness of slice in direction of B', unit: 'm' },
      { tex: 'q', typed: ['q'], meaning: 'Charge of carrier (e.g. 1.60 × 10⁻¹⁹)', unit: 'C' },
    ],
    note: 'Semiconductors are used because their $n$ is much smaller than in metals, so $V_H$ is much larger and easy to measure.',
  },
  {
    id: 'f_faraday_coil',
    topic: 'Electromagnetic Induction',
    name: 'Peak induced e.m.f. in a rotating coil',
    equations: ['E_0 = B A N \\omega = B A N (2\\pi f)'],
    symbols: [
      { tex: 'E_0', typed: ['E₀'], meaning: 'Peak induced e.m.f.', unit: 'V' },
      { tex: 'B', typed: ['B'], meaning: 'Magnetic flux density', unit: 'T' },
      { tex: 'A', typed: ['A'], meaning: 'Area of each turn', unit: 'm²' },
      { tex: 'N', typed: ['N'], meaning: 'Number of turns', unit: 'no unit' },
      { tex: '\\omega', typed: ['ω'], meaning: 'Angular speed of the coil (2πf)', unit: 'rad s⁻¹' },
      { tex: 'f', typed: ['f'], meaning: 'Frequency of rotation', unit: 'Hz' },
    ],
    note: 'The instantaneous e.m.f. is $E = E_0 \\sin \\omega t$ and the flux linkage is $BAN \\cos \\omega t$, so they are 90° out of phase.',
  },
  {
    id: 'f_photoelectric',
    topic: 'Quantum Physics',
    name: 'Einstein’s photoelectric equation',
    equations: ['h f = \\Phi + \\tfrac{1}{2}m v_{\\text{max}}^2', 'h f = \\Phi + e V_s'],
    symbols: [
      { tex: 'hf', typed: ['hf'], meaning: 'Incident photon energy', unit: 'J' },
      { tex: 'h', typed: ['h'], meaning: 'Planck constant (6.63 × 10⁻³⁴)', unit: 'J s' },
      { tex: 'f', typed: ['f'], meaning: 'Frequency of the incident light', unit: 'Hz' },
      { tex: '\\Phi', typed: ['Φ'], meaning: 'Work function energy', unit: 'J' },
      { tex: 'm', typed: ['m'], meaning: 'Mass of an electron (9.11 × 10⁻³¹)', unit: 'kg' },
      { tex: 'v_{\\text{max}}', typed: ['vmax'], meaning: 'Maximum speed of the emitted electrons', unit: 'm s⁻¹' },
      { tex: 'e', typed: ['e'], meaning: 'Elementary charge (1.60 × 10⁻¹⁹)', unit: 'C' },
      { tex: 'V_s', typed: ['Vs'], meaning: 'Stopping potential', unit: 'V' },
    ],
    note: 'A graph of $V_s$ against $f$ is a straight line with gradient $h/e$ and $x$‑intercept equal to the threshold frequency $f_0$.',
  },
  {
    id: 'f_decay_law',
    topic: 'Nuclear Physics',
    name: 'Radioactive decay law',
    equations: ['A = \\lambda N', 'N = N_0\\, e^{-\\lambda t}'],
    symbols: [
      { tex: 'A', typed: ['A'], meaning: 'Activity', unit: 'Bq (s⁻¹)' },
      { tex: '\\lambda', typed: ['λ'], meaning: 'Decay constant (ln 2 ÷ half-life)', unit: 's⁻¹' },
      { tex: 'N', typed: ['N'], meaning: 'Number of undecayed nuclei remaining', unit: 'no unit' },
      { tex: 'N_0', typed: ['N₀'], meaning: 'Number of undecayed nuclei at the start', unit: 'no unit' },
      { tex: 't', typed: ['t'], meaning: 'Time since the start', unit: 's' },
    ],
    note: 'Convert the half-life to seconds before calculating an activity in becquerels (Bq).',
  },
  {
    id: 'f_ultrasound_reflection',
    topic: 'Medical Physics',
    name: 'Ultrasound intensity reflection coefficient',
    equations: ['\\alpha = \\frac{I_r}{I_0} = \\frac{(Z_2 - Z_1)^2}{(Z_2 + Z_1)^2}'],
    symbols: [
      { tex: '\\alpha', typed: ['α'], meaning: 'Fraction of intensity reflected', unit: 'no unit' },
      { tex: 'I_r,\\; I_0', typed: ['Ir', 'I₀'], meaning: 'Reflected and incident intensities', unit: 'W m⁻²' },
      { tex: 'Z_1,\\; Z_2', typed: ['Z', 'Z₁', 'Z₂'], meaning: 'Acoustic impedances (Z = ρc)', unit: 'kg m⁻² s⁻¹' },
    ],
    note: 'This is why coupling gel is needed. Between air $(Z = 430)$ and skin $(Z = 1.6 \\times 10^6)$, about 99.9% of the intensity is reflected without it.',
  },
  {
    id: 'f_hubble_law',
    topic: 'Astronomy & Cosmology',
    name: 'Hubble’s law and redshift',
    equations: ['v = H_0\\, d', '\\frac{\\Delta\\lambda}{\\lambda} \\approx \\frac{v}{c}'],
    symbols: [
      { tex: 'v', typed: ['v'], meaning: 'Recession velocity of galaxy', unit: 'm s⁻¹' },
      { tex: 'H_0', typed: ['H₀'], meaning: 'Hubble constant (about 2.4 × 10⁻¹⁸)', unit: 's⁻¹' },
      { tex: 'd', typed: ['d'], meaning: 'Distance to galaxy', unit: 'm' },
      { tex: '\\Delta\\lambda', typed: ['Δλ'], meaning: 'Increase in wavelength', unit: 'm' },
      { tex: '\\lambda', typed: ['λ'], meaning: 'Wavelength emitted by the source', unit: 'm' },
      { tex: 'c', typed: ['c'], meaning: 'Speed of light in free space (3.00 × 10⁸)', unit: 'm s⁻¹' },
    ],
    note: '$1/H_0$ gives an estimate of the age of the Universe, assuming a constant rate of expansion.',
  },
  {
    id: 'f_p5_uncertainty_log',
    topic: 'Paper 5 Analysis',
    name: 'Uncertainty in a natural logarithm',
    equations: ['\\Delta (\\ln x) = \\frac{\\Delta x}{x}'],
    symbols: [
      { tex: '\\Delta (\\ln x)', typed: ['Δln(x)', 'ln'], meaning: 'Absolute uncertainty in ln(x)', unit: 'no unit' },
      { tex: '\\Delta x', typed: ['Δx'], meaning: 'Absolute uncertainty in raw x', unit: 'same as x' },
      { tex: 'x', typed: ['x'], meaning: 'Raw measurement value', unit: 'unit of x' },
    ],
    note: 'For Paper 5 Question 2: the absolute uncertainty in a natural log is the fractional uncertainty in the raw value.',
  },
];

const TOPICS = [...new Set(FORMULAE.map((f) => f.topic))];

/** Folds subscripts (x₀ to x0), curly quotes and LaTeX punctuation, so what people type finds what they see. */
const fold = (text: string) =>
  text
    .normalize('NFKC')
    .replace(/[‘’]/g, "'")
    .replace(/\\text|[\\{}_^$]/g, '');

const searchText = (f: Formula) =>
  fold(
    [f.name, f.topic, f.note, ...f.symbols.flatMap((s) => [s.tex, ...s.typed, s.meaning, s.unit])].join(' ')
  ).toLowerCase();

/** One or two characters is most likely a symbol, where T and t differ. Anything else searches all the text. */
function findFormulae(items: Formula[], search: string) {
  const query = fold(search.trim());
  if (!query) return items;
  if (query.length <= 2) {
    const bySymbol = items.filter((f) =>
      f.symbols.some((s) => s.typed.some((typed) => fold(typed) === query))
    );
    if (bySymbol.length > 0) return bySymbol;
  }
  return items.filter((f) => searchText(f).includes(query.toLowerCase()));
}

const NoteText: React.FC<{ children: string }> = ({ children }) => (
  <>
    {children.split('$').map((part, i) => (i % 2 ? <MathTex key={i} math={part} className="whitespace-nowrap" /> : part))}
  </>
);

const FormulaEntry: React.FC<{ formula: Formula }> = ({ formula }) => (
  <article className="grid gap-x-10 gap-y-5 py-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    <div className="min-w-0">
      <h3 className="font-semibold">{formula.name}</h3>
      <div className="mt-4 space-y-3 text-lg sm:text-xl">
        {formula.equations.map((equation) => (
          <MathTex
            key={equation}
            math={`\\displaystyle ${equation}`}
            className="block overflow-x-auto overflow-y-hidden py-1 whitespace-nowrap"
          />
        ))}
      </div>
    </div>
    <div className="min-w-0">
      <table className="w-full text-sm">
        <caption className="sr-only">Symbols in {formula.name}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Symbol</th>
            <th scope="col">Meaning</th>
            <th scope="col">Unit</th>
          </tr>
        </thead>
        <tbody>
          {formula.symbols.map((s) => (
            <tr key={s.tex} className="align-baseline">
              <th scope="row" className="w-[4.75rem] py-1 pr-3 text-left sm:w-24 font-normal whitespace-nowrap">
                <MathTex math={s.tex} />
              </th>
              <td className="py-1 pr-3">{s.meaning}</td>
              <td className="py-1 text-right whitespace-nowrap text-pencil">{s.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 border-t border-rule pt-3 text-pencil">
        <NoteText>{formula.note}</NoteText>
      </p>
    </div>
  </article>
);

export const FormulaVault: React.FC = () => {
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');

  const found = useMemo(
    () => findFormulae(topic === 'All' ? FORMULAE : FORMULAE.filter((f) => f.topic === topic), search),
    [search, topic]
  );

  const clear = () => {
    setSearch('');
    setTopic('All');
  };

  return (
    <div>
      <PageHeader title="Formulae">
        {FORMULAE.length} equations for Papers 4 and 5, each with its symbols, units and one point to remember. This is a
        selection, not the whole syllabus.
      </PageHeader>

      <div className="mb-5 grid gap-4 sm:max-w-2xl sm:grid-cols-2">
        <Select
          label="Topic"
          value={topic}
          onChange={setTopic}
          options={[{ value: 'All', label: 'All topics' }, ...TOPICS.map((t) => ({ value: t, label: t }))]}
        />
        <SearchField
          label="Search by name or symbol"
          value={search}
          onChange={setSearch}
          placeholder="Hall voltage, ω, x₀…"
        />
      </div>

      <p role="status" className="sr-only">
        {found.length} of {FORMULAE.length} formulae shown
      </p>

      <Sheet>
        {found.length === 0 ? (
          <div className="py-6">
            <p>
              No formula matches “{search.trim()}”{topic !== 'All' && ` in ${topic}`}. Try the name of a quantity, its
              symbol or its unit.
            </p>
            <Button className="mt-4" onClick={clear}>
              Show all formulae
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {TOPICS.map((name) => {
              const items = found.filter((f) => f.topic === name);
              if (items.length === 0) return null;
              return (
                <section key={name}>
                  <h2 className="border-b-2 border-ink pb-2 text-lg font-semibold tracking-tight">{name}</h2>
                  <div className="divide-y divide-rule">
                    {items.map((formula) => (
                      <FormulaEntry key={formula.id} formula={formula} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </Sheet>
    </div>
  );
};
