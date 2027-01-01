import React, { lazy, Suspense } from 'react';
import { PageHeader, Select } from './ui';

const SIMULATIONS = [
  {
    id: 'fields',
    name: 'Charged particles',
    View: lazy(() => import('./physics/ChargedParticleFields').then((m) => ({ default: m.ChargedParticleFields }))),
  },
  {
    id: 'orbit',
    name: 'Orbits',
    View: lazy(() => import('./physics/OrbitalGravitation').then((m) => ({ default: m.OrbitalGravitation }))),
  },
  {
    id: 'induction',
    name: 'Induction',
    View: lazy(() => import('./physics/LenzInductionSimulation').then((m) => ({ default: m.LenzInductionSimulation }))),
  },
  {
    id: 'banking',
    name: 'Banked curves',
    View: lazy(() => import('./physics/CircularMotionBanking').then((m) => ({ default: m.CircularMotionBanking }))),
  },
  {
    id: 'electric',
    name: 'Electric fields',
    View: lazy(() => import('./physics/ElectricFieldSimulation').then((m) => ({ default: m.ElectricFieldSimulation }))),
  },
  {
    id: 'pendulum',
    name: 'Pendulum',
    View: lazy(() => import('./physics/PendulumSimulation').then((m) => ({ default: m.PendulumSimulation }))),
  },
  {
    id: 'waves',
    name: 'Light waves',
    View: lazy(() => import('./physics/WaveOpticsSimulation').then((m) => ({ default: m.WaveOpticsSimulation }))),
  },
  {
    id: 'projectile',
    name: 'Projectiles',
    View: lazy(() => import('./physics/ProjectileMotion').then((m) => ({ default: m.ProjectileMotion }))),
  },
];

export const Simulations: React.FC<{ selected?: string }> = ({ selected }) => {
  const active = SIMULATIONS.find((s) => s.id === selected) ?? SIMULATIONS[0];

  return (
    <div>
      <PageHeader title="Simulations">
        Change one quantity at a time and watch what the vectors do. Each arrow keeps its colour across every
        simulation, so velocity is always blue.
      </PageHeader>

      <Select
        className="mb-5 sm:hidden"
        label="Simulation"
        value={active.id}
        onChange={(id) => {
          window.location.hash = `#/simulations/${id}`;
        }}
        options={SIMULATIONS.map((s) => ({ value: s.id, label: s.name }))}
      />
      <nav aria-label="Simulations" className="mb-5 hidden flex-wrap gap-x-6 border-b border-edge sm:flex">
        {SIMULATIONS.map((s) => (
          <a
            key={s.id}
            href={`#/simulations/${s.id}`}
            aria-current={s.id === active.id ? 'page' : undefined}
            className={`-mb-px flex min-h-11 items-center border-b-[3px] ${
              s.id === active.id ? 'border-ink font-semibold' : 'border-transparent text-pencil hover:text-pen'
            }`}
          >
            {s.name}
          </a>
        ))}
      </nav>

      <Suspense fallback={<p className="py-16 text-pencil">Loading simulation…</p>}>
        <active.View />
      </Suspense>
    </div>
  );
};
