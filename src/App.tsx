import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { toggleTheme, useTheme } from './utils/theme';

const page = <K extends string>(load: () => Promise<Record<K, React.ComponentType>>, name: K) =>
  lazy(() => load().then((m) => ({ default: m[name] })));

const Overview = page(() => import('./components/Overview'), 'Overview');
const MultipleChoice = page(() => import('./components/paper1/MultipleChoice'), 'MultipleChoice');
const ASQuestions = page(() => import('./components/paper2/Paper2Questions'), 'Paper2Questions');
const TableAndGraph = page(() => import('./components/paper3/TableAndGraphQ1'), 'TableAndGraphQ1');
const Evaluation = page(() => import('./components/paper3/EvaluationQ2'), 'EvaluationQ2');
const Definitions = page(() => import('./components/paper4/VerbatimDefinitionTrainer'), 'VerbatimDefinitionTrainer');
const Questions = page(() => import('./components/paper4/Paper4Questions'), 'Paper4Questions');
const Planning = page(() => import('./components/paper5/PlanningMasteryQ1'), 'PlanningMasteryQ1');
const Analysis = page(() => import('./components/paper5/AnalysisEvaluationQ2'), 'AnalysisEvaluationQ2');
const Mistakes = page(() => import('./components/BlacklistExaminerReport'), 'BlacklistExaminerReport');
const Formulae = page(() => import('./components/vault/FormulaVault'), 'FormulaVault');
const Simulations = lazy(() => import('./components/Simulations').then((m) => ({ default: m.Simulations })));

const NAV = [
  { heading: 'Paper 1', items: [{ id: 'multiple-choice', name: 'Multiple choice' }] },
  { heading: 'Paper 2', items: [{ id: 'as-questions', name: 'Structured questions' }] },
  {
    heading: 'Paper 3',
    items: [
      { id: 'table-and-graph', name: 'Table and graph' },
      { id: 'evaluation', name: 'Evaluation' },
    ],
  },
  {
    heading: 'Paper 4',
    items: [
      { id: 'definitions', name: 'Definitions' },
      { id: 'questions', name: 'Structured questions' },
    ],
  },
  {
    heading: 'Paper 5',
    items: [
      { id: 'planning', name: 'Planning' },
      { id: 'analysis', name: 'Analysis' },
    ],
  },
  {
    heading: 'Reference',
    items: [
      { id: 'mistakes', name: 'Common mistakes' },
      { id: 'formulae', name: 'Formulae' },
      { id: 'simulations', name: 'Simulations' },
    ],
  },
];

const TITLES = Object.fromEntries(NAV.flatMap((group) => group.items.map((item) => [
      item.id,
      group.heading.startsWith('Paper') ? `${group.heading}: ${item.name}` : item.name,
    ])));

/** The address after the hash is the page, e.g. #/simulations/orbit, so back, forward and bookmarks work. */
function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '').split('/');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const update = () => setRoute(read());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}

const NavList: React.FC<{ current: string }> = ({ current }) => (
  <div className="space-y-6">
    {NAV.map((group) => (
      <div key={group.heading}>
        <h2 className="text-sm text-pencil">{group.heading}</h2>
        <ul className="mt-1">
          {group.items.map((item) => (
            <li key={item.id}>
              <a
                href={`#/${item.id}`}
                aria-current={current === item.id ? 'page' : undefined}
                className={`-ml-[15px] flex min-h-11 items-center border-l-[3px] pl-3 ${
                  current === item.id
                    ? 'border-ink font-semibold'
                    : 'border-transparent hover:text-pen hover:underline hover:underline-offset-4'
                }`}
              >
                {item.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

const ThemeButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const dark = useTheme() === 'dark';
  const Icon = dark ? Sun : Moon;
  const label = dark ? 'Use light theme' : 'Use dark theme';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:text-pen ${className}`}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
};

const Wordmark = () => (
  <a href="#/" className="inline-flex min-h-11 items-center gap-2 font-serif text-xl font-semibold tracking-tight">
    <span>Axiom</span> <span className="text-pencil">Physics</span>
  </a>
);

export default function App() {
  const [section, detail] = useRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    document.title = TITLES[section] ? `${TITLES[section]} | Axiom` : 'Axiom: Physics practice for Cambridge 9702';
    setMenuOpen(false);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [section]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-paper focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="border-b border-rule lg:hidden">
        <div className="flex items-center justify-between px-5 py-1.5">
          <Wordmark />
          <div className="flex items-center gap-1">
            <ThemeButton />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
              className="-mr-2 inline-flex min-h-11 items-center gap-2 px-2 font-medium"
            >
              {menuOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-nav" aria-label="Main" className="border-t border-rule px-5 py-5">
            <NavList current={section} />
          </nav>
        )}
      </header>

      <aside className="hidden border-r border-rule lg:block">
        <div className="sticky top-0 max-h-screen overflow-y-auto px-7 py-6">
          <div className="-mr-4 flex items-center justify-between">
            <Wordmark />
            <ThemeButton />
          </div>
          <nav aria-label="Main" className="mt-6">
            <NavList current={section} />
          </nav>
        </div>
      </aside>

      <main
        ref={mainRef}
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[72rem] min-w-0 px-4 pt-8 pb-20 outline-none sm:px-8 lg:px-12 lg:pt-12"
      >
        <Suspense fallback={<p className="py-16 text-pencil">Loading…</p>}>
          {section === 'multiple-choice' ? (
            <MultipleChoice />
          ) : section === 'as-questions' ? (
            <ASQuestions />
          ) : section === 'table-and-graph' ? (
            <TableAndGraph />
          ) : section === 'evaluation' ? (
            <Evaluation />
          ) : section === 'definitions' ? (
            <Definitions />
          ) : section === 'questions' ? (
            <Questions />
          ) : section === 'planning' ? (
            <Planning />
          ) : section === 'analysis' ? (
            <Analysis />
          ) : section === 'mistakes' ? (
            <Mistakes />
          ) : section === 'formulae' ? (
            <Formulae />
          ) : section === 'simulations' ? (
            <Simulations selected={detail} />
          ) : (
            <Overview />
          )}
        </Suspense>
      </main>
    </div>
  );
}
