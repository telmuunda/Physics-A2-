import React, { useMemo, useState } from 'react';
import { Check as Tick, X as Cross } from 'lucide-react';
import { Button, Choice, PageHeader, SearchField, Sheet } from './ui';

interface Mistake {
  id: string;
  paper: 'Paper 4' | 'Paper 5';
  topic: string;
  title: string;
  /** What students write, word for word. */
  wrote?: string[];
  /** What students do, when the mistake is not a form of words. */
  did?: string;
  earns: string;
  reason: string;
}

const MISTAKES: Mistake[] = [
  {
    id: 'p1',
    paper: 'Paper 4',
    topic: 'Gravitational Fields',
    title: 'Definition of gravitational potential',
    wrote: ['Work done to move a mass from infinity'],
    earns: 'Work done per unit mass in bringing a small test mass from infinity to the point.',
    reason:
      'Without “per unit mass” there is no mark. Potential is a property of the field per kilogram, whereas potential energy depends on the mass.',
  },
  {
    id: 'p2',
    paper: 'Paper 4',
    topic: 'Gravitational Fields',
    title: 'Why potential is always negative',
    wrote: ['Because gravity pulls objects down'],
    earns:
      'Gravitational potential is defined to be zero at infinity. Because gravitational forces are attractive, work is done by the field (energy is released) as a mass approaches from infinity, making the potential negative.',
    reason:
      'Two points are needed: the zero of potential is at infinity, and the force is attractive, so work is done by the field.',
  },
  {
    id: 'p3',
    paper: 'Paper 4',
    topic: 'Oscillations',
    title: 'Condition for simple harmonic motion',
    wrote: ['Force is proportional to displacement', 'Acceleration is proportional to distance'],
    earns:
      'Acceleration is directly proportional to displacement from a fixed point and is always directed towards that fixed point (or in the opposite direction to displacement).',
    reason:
      '“Distance” loses the mark because displacement is a vector. Leaving out “directly” or the direction loses the second mark.',
  },
  {
    id: 'p4',
    paper: 'Paper 4',
    topic: 'Thermal Physics',
    title: 'Definition of internal energy',
    wrote: ['Total kinetic and potential energy of all particles'],
    earns:
      'Sum of the random distribution of kinetic and potential energies associated with the molecules or atoms of the system.',
    reason:
      '“Random” is required. It separates the internal energy of the molecules from the kinetic energy of the whole object moving.',
  },
  {
    id: 'p5',
    paper: 'Paper 4',
    topic: 'Electromagnetic Induction',
    title: 'Faraday’s law',
    wrote: ['Induced emf is proportional to rate of change of magnetic flux'],
    earns:
      'The magnitude of the induced e.m.f. is directly proportional to the rate of change of magnetic flux linkage.',
    reason:
      'For a coil of N turns it must be flux linkage (NΦ), not just flux (Φ). It must also say “rate of change”, not “change”.',
  },
  {
    id: 'p6',
    paper: 'Paper 4',
    topic: 'Electromagnetic Induction',
    title: 'Lenz’s law',
    wrote: ['Induced current opposes the magnetic field'],
    earns: 'The direction of the induced e.m.f. or current is such as to oppose the change producing it.',
    reason:
      'It opposes the change, not the field itself. If an external field is decreasing, the induced field is in the same direction as it, to oppose the decrease.',
  },
  {
    id: 'p7',
    paper: 'Paper 4',
    topic: 'Quantum Physics',
    title: 'Work function energy',
    wrote: ['Energy needed to emit an electron from a metal'],
    earns: 'The minimum photon energy required to release an electron from the surface of a metal.',
    reason:
      'Both “minimum” and “from the surface” are needed. Electrons deeper in the metal require more energy because of collisions.',
  },
  {
    id: 'p8',
    paper: 'Paper 4',
    topic: 'Nuclear Physics',
    title: 'Binding energy of a nucleus',
    wrote: ['Energy that holds the nucleus together', 'Energy in the nuclear bonds'],
    earns:
      'The minimum energy required to completely separate all the constituent nucleons of a nucleus to infinity.',
    reason: 'Define it by the work required to separate all the nucleons to infinity. Casual phrasing is not accepted.',
  },
  {
    id: 'p9',
    paper: 'Paper 4',
    topic: 'Nuclear Physics',
    title: 'Decay constant and activity',
    wrote: ['Decay constant is the rate of decay of a radioactive substance'],
    earns:
      'Decay constant (λ) is the probability per unit time of the decay of a given nucleus. Activity (A) is the rate of decay (decays per unit time).',
    reason: 'These are different quantities: λ is a probability per unit time (s⁻¹), and activity is dN/dt (Bq).',
  },
  {
    id: 'p10',
    paper: 'Paper 5',
    topic: 'Question 1: Planning',
    title: 'Safety (1 mark)',
    wrote: ['Wear a lab coat and tie hair back', 'Be careful when handling weights'],
    earns:
      'State the specific hazard, the risk it causes and a precaution against it: “The wire is under high tension (hazard) and could snap and strike an eye (risk), so wear safety goggles and place a protective screen around the weights (precaution).”',
    reason: 'General laboratory rules earn no marks. The precaution must deal with a hazard of this experiment.',
  },
  {
    id: 'p11',
    paper: 'Paper 5',
    topic: 'Question 1: Planning',
    title: 'Controlled variables',
    did: 'Listing variables without saying how they are kept constant.',
    earns:
      'Name the variable and give the physical method: “Keep the length L of the wire constant by clamping triangular wooden bridges at marked positions on the bench and measuring with a metre rule.”',
    reason:
      '“Keep temperature constant” or “keep length constant” alone earns no marks. Give the method or instrument that keeps it constant.',
  },
  {
    id: 'p13',
    paper: 'Paper 5',
    topic: 'Question 2: Table',
    title: 'Significant figures in logarithm columns',
    did: 'Giving ln(V) to 2 significant figures because V was given to 2 significant figures.',
    earns:
      'The number of decimal places in ln(x) must equal the number of significant figures in x, or one more. If V = 8.8 (2 s.f.), ln(V) must be 2.18 (2 d.p.) or 2.175 (3 d.p.).',
    reason:
      'A small change in V changes ln(V) by about ΔV / V. Changing 8.8 by 0.1 changes its logarithm by about 0.01, so the second decimal place is the last one that V can fix.',
  },
  {
    id: 'p12',
    paper: 'Paper 5',
    topic: 'Question 2: Graph',
    title: 'Gradient triangle',
    did: 'Using plotted data points in the calculation, or drawing a small triangle.',
    earns:
      'Draw a triangle that spans at least 50% of the straight line you drew, and read its coordinates where the line crosses the grid.',
    reason: 'Data points that do not lie exactly on the line of best fit lose the gradient mark.',
  },
  {
    id: 'p14',
    paper: 'Paper 5',
    topic: 'Question 2: Graph',
    title: 'Worst acceptable line',
    did: 'Drawing a second line at random, or one that misses an error bar.',
    earns:
      'Draw the steepest or shallowest straight line that passes through all the error bars, from the top of the first to the bottom of the last, and label it “WAL”.',
    reason:
      'If the line misses even one error bar, or is drawn as a curve, you lose the mark for the line and the mark for the uncertainty in the gradient.',
  },
];

const PAPERS = ['Paper 4', 'Paper 5'] as const;
type Filter = 'All' | (typeof PAPERS)[number];

/** Curly and straight quotes match each other, and search ignores case. */
const plain = (text: string) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

const searchText = (m: Mistake) =>
  plain([m.paper, m.topic, m.title, ...(m.wrote ?? []), m.did ?? '', m.earns, m.reason].join(' '));

const groupByTopic = (items: Mistake[]) => {
  const groups = new Map<string, Mistake[]>();
  for (const item of items) groups.set(item.topic, [...(groups.get(item.topic) ?? []), item]);
  return [...groups];
};

const Entry: React.FC<{ item: Mistake }> = ({ item }) => (
  <li className="py-6 first:pt-0 last:pb-0">
    <h4 className="font-semibold">{item.title}</h4>
    <div className="mt-3 grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 gap-y-3">
      <Cross aria-hidden="true" strokeWidth={2.75} className="mt-1 size-5 text-marker" />
      {item.wrote ? (
        <p className="font-serif text-lg text-pen">
          <span className="sr-only">Loses the mark: </span>
          {item.wrote.map((quote, i) => (
            <React.Fragment key={quote}>
              {i > 0 && <span className="font-sans text-base text-pencil"> or </span>}“{quote}”
            </React.Fragment>
          ))}
        </p>
      ) : (
        <p className="font-serif text-lg">
          <span className="sr-only">Loses the mark: </span>
          {item.did}
        </p>
      )}
      <Tick aria-hidden="true" strokeWidth={2.75} className="mt-1 size-5 text-tick" />
      <p className="font-serif text-lg">
        <span className="sr-only">Earns the mark: </span>
        {item.earns}
      </p>
      <p className="col-start-2 max-w-[65ch] text-pencil">{item.reason}</p>
    </div>
  </li>
);

export const BlacklistExaminerReport: React.FC = () => {
  const [paper, setPaper] = useState<Filter>('All');
  const [search, setSearch] = useState('');

  const found = useMemo(() => {
    const query = plain(search.trim());
    return MISTAKES.filter((m) => (paper === 'All' || m.paper === paper) && searchText(m).includes(query));
  }, [paper, search]);

  const clear = () => {
    setPaper('All');
    setSearch('');
  };

  return (
    <div>
      <PageHeader title="Common mistakes">
        Answers that sound right but lose marks. The cross shows what students write or do, the tick shows what earns the
        mark, and the reason is underneath.
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <Choice<Filter>
          label="Show"
          value={paper}
          onChange={setPaper}
          options={[
            { value: 'All', label: 'Both papers' },
            { value: 'Paper 4', label: 'Paper 4' },
            { value: 'Paper 5', label: 'Paper 5' },
          ]}
        />
        <SearchField
          label="Search mistakes"
          value={search}
          onChange={setSearch}
          placeholder="flux linkage, safety…"
          className="w-full sm:w-72"
        />
      </div>

      <p role="status" className="sr-only">
        {found.length} of {MISTAKES.length} mistakes shown
      </p>

      <Sheet>
        {found.length === 0 ? (
          <div className="py-6">
            <p>
              Nothing matches “{search.trim()}”{paper !== 'All' && ` in ${paper}`}. Try a topic, or a word from the
              definition.
            </p>
            <Button className="mt-4" onClick={clear}>
              Show all mistakes
            </Button>
          </div>
        ) : (
          <div className="space-y-12">
            {PAPERS.map((name) => {
              const topics = groupByTopic(found.filter((m) => m.paper === name));
              if (topics.length === 0) return null;
              return (
                <section key={name}>
                  <h2 className="border-b-2 border-ink pb-2 text-xl font-semibold tracking-tight">{name}</h2>
                  <div className="divide-y divide-rule">
                    {topics.map(([topic, items]) => (
                      <div key={topic} className="grid gap-x-8 gap-y-4 py-7 lg:grid-cols-[11rem_minmax(0,1fr)]">
                        <h3 className="text-pencil">{topic}</h3>
                        <ul className="divide-y divide-rule">
                          {items.map((item) => (
                            <Entry key={item.id} item={item} />
                          ))}
                        </ul>
                      </div>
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
