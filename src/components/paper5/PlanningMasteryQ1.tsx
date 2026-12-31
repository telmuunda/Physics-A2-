import React, { useState } from 'react';
import { PLANNING_SCENARIOS } from '../../data/paper5Scenarios';
import { typeset } from '../../utils/typeset';
import { MathTex } from '../MathTex';
import { Check, Choice, Marks, PageHeader, Sheet } from '../ui';

const AREA_IDS = ['problem', 'data', 'analysis', 'safety'];
const DETAIL_MARKS = 4;

/** Plain-text maths from the scenarios, with e^(...) raised and V_H lowered. */
const Prose: React.FC<{ text: string }> = ({ text }) => (
  <>
    {typeset(text)
      .split(/(e\^\([^)]*\)|\b[A-Z]_[A-Z]\b)/)
      .map((piece, i) => {
        if (piece.startsWith('e^(')) {
          return (
            <span key={i} className="whitespace-nowrap">
              e<sup>{piece.slice(3, -1)}</sup>
            </span>
          );
        }
        if (/^[A-Z]_[A-Z]$/.test(piece)) {
          return (
            <React.Fragment key={i}>
              {piece[0]}
              <sub>{piece[2]}</sub>
            </React.Fragment>
          );
        }
        return piece;
      })}
  </>
);

const toTex = (equation: string) => equation.replace(/\bln\(/g, '\\ln(');

/** "Calibrated signal generator (...)." reads on as "a calibrated signal generator (...)". */
const midSentence = (text: string) => text.charAt(0).toLowerCase() + text.slice(1).replace(/\.\s*$/, '');

const Area: React.FC<{ title: string; marks: number; children: React.ReactNode }> = ({ title, marks, children }) => (
  <section className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-3 border-t border-rule py-8 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:gap-x-10">
    <h3 className="text-lg font-semibold">{title}</h3>
    <Marks n={marks} className="font-serif text-lg md:col-start-3 md:row-start-1" />
    <div className="col-span-2 min-w-0 max-w-[65ch] space-y-4 md:col-span-1 md:col-start-2 md:row-start-1">
      {children}
    </div>
  </section>
);

const Term: React.FC<{ term: string; children: React.ReactNode }> = ({ term, children }) => (
  <div>
    <dt className="text-sm text-pencil">{term}</dt>
    <dd>{children}</dd>
  </div>
);

export const PlanningMasteryQ1: React.FC = () => {
  const [scenarioId, setScenarioId] = useState(PLANNING_SCENARIOS[0].id);
  const [covered, setCovered] = useState<Record<string, boolean>>({});

  const scenario = PLANNING_SCENARIOS.find((s) => s.id === scenarioId) ?? PLANNING_SCENARIOS[0];
  const { independentVariable: iv, dependentVariable: dv, methodOfAnalysis: analysis } = scenario;
  const safety = scenario.safetyRequirement;
  const details = scenario.additionalDetailPoints;

  const keyFor = (id: string) => `${scenario.id}:${id}`;
  const isCovered = (id: string) => !!covered[keyFor(id)];
  const setIsCovered = (id: string, checked: boolean) =>
    setCovered((prev) => ({ ...prev, [keyFor(id)]: checked }));

  const areasCovered = AREA_IDS.filter(isCovered).length;
  const detailsCovered = details.filter((_, i) => isCovered(`detail-${i}`)).length;

  const areaCheck = (id: string, area: string) => (
    <Check
      label={
        <>
          I covered this<span className="sr-only">: {area}</span>
        </>
      }
      checked={isCovered(id)}
      onChange={(checked) => setIsCovered(id, checked)}
    />
  );

  return (
    <div>
      <PageHeader
        title="Planning"
        aside={
          <p role="status" className="text-pencil">
            <strong className="font-semibold text-ink">{areasCovered + detailsCovered}</strong> of{' '}
            {AREA_IDS.length + details.length} points covered
          </p>
        }
      >
        Question 1 gives you a relationship to test and 15 marks for the plan. Write your own plan first, then tick off
        what you covered in each of the five areas.
      </PageHeader>

      <div className="mb-5">
        <Choice
          label="Experiment"
          value={scenario.id}
          onChange={setScenarioId}
          options={PLANNING_SCENARIOS.map((s) => ({ value: s.id, label: s.title.replace(/\s*\(.*\)$/, '') }))}
        />
      </div>

      <Sheet as="article" className="!pb-0">
        <h2 className="sr-only">{scenario.title}</h2>
        <div className="flex gap-4 font-serif text-lg sm:gap-6">
          <span className="font-semibold">1</span>
          <p className="min-w-0 max-w-[70ch] flex-1">
            <Prose text={scenario.investigationBrief} />
          </p>
        </div>

        <figure className="my-8 sm:pl-9">
          <div dangerouslySetInnerHTML={{ __html: scenario.svgDiagram }} />
          <figcaption className="mt-3 max-w-[60ch] text-sm text-pencil">
            Your diagram must show the complete arrangement, with every measuring instrument labelled.
          </figcaption>
        </figure>

        <Area title="Defining the problem" marks={3}>
          <dl className="space-y-4">
            <Term term="Independent variable">
              <p className="font-semibold">
                {iv.name}, <var className="font-serif">{iv.symbol}</var> / {iv.units}
              </p>
              <p>
                <Prose text={iv.howVaried} />
              </p>
            </Term>
            <Term term="Dependent variable">
              <p className="font-semibold">
                {dv.name}, <var className="font-serif">{dv.symbol}</var> / {dv.units}
              </p>
              <p>
                Measure with a <Prose text={midSentence(dv.instrument)} />.
              </p>
            </Term>
            <Term term="Variables to keep constant">
              <ul className="space-y-2">
                {scenario.controlledVariables.map((cv) => (
                  <li key={cv.variable}>
                    <strong className="font-semibold">{cv.variable}.</strong> <Prose text={cv.howControlled} />
                  </li>
                ))}
              </ul>
            </Term>
          </dl>
          {areaCheck('problem', 'defining the problem')}
        </Area>

        <Area title="Data collection" marks={5}>
          <ol className="list-decimal space-y-2 pl-6 marker:text-pencil">
            <li>Set up the apparatus as shown in the labelled diagram.</li>
            <li>
              Set the first value of <var className="font-serif">{iv.symbol}</var> and measure{' '}
              <var className="font-serif">{dv.symbol}</var> with a <Prose text={midSentence(dv.instrument)} />.
            </li>
            <li>
              <Prose text={dv.howMeasured} />
            </li>
            <li>
              Repeat each measurement of <var className="font-serif">{dv.symbol}</var> at least 3 times and calculate the
              mean.
            </li>
            <li>
              Change <var className="font-serif">{iv.symbol}</var> and repeat, to obtain at least 6 sets of readings over
              a wide range.
            </li>
          </ol>
          {areaCheck('data', 'data collection')}
        </Area>

        <Area title="Method of analysis" marks={2}>
          <p>Take logarithms to turn the relationship into a straight line, y = mx + c:</p>
          <p className="overflow-x-auto overflow-y-hidden py-1 text-lg">
            <MathTex math={toTex(analysis.linearizedEquation)} />
          </p>
          <p>
            Plot <MathTex math={toTex(analysis.graphYAxis)} /> on the y-axis against{' '}
            <MathTex math={toTex(analysis.graphXAxis)} /> on the x-axis. Then{' '}
            <span className="whitespace-nowrap">{analysis.gradientExpression}</span> and{' '}
            <span className="whitespace-nowrap">{analysis.yInterceptExpression}</span>.
          </p>
          <p>
            <Prose text={analysis.constantDetermination} />
          </p>
          {areaCheck('analysis', 'method of analysis')}
        </Area>

        <Area title="Safety" marks={1}>
          <p>Name a hazard specific to this experiment, the risk it causes and a precaution that deals with it.</p>
          <dl className="space-y-4">
            <Term term="Hazard">{safety.hazard}</Term>
            <Term term="Risk">{safety.risk}</Term>
            <Term term="Precaution">{safety.precaution}</Term>
          </dl>
          <p className="text-marker">{safety.unacceptableGeneralization}</p>
          {areaCheck('safety', 'safety')}
        </Area>

        <Area title="Additional detail" marks={DETAIL_MARKS}>
          <p>
            Each of these can earn a mark, up to {DETAIL_MARKS}. You have covered{' '}
            <strong className="font-semibold tabular-nums">
              {detailsCovered} of {details.length}
            </strong>
            .
          </p>
          <ul className="divide-y divide-rule">
            {details.map((detail, i) => (
              <li key={detail.point}>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 py-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-[1.125rem] shrink-0"
                    checked={isCovered(`detail-${i}`)}
                    onChange={(e) => setIsCovered(`detail-${i}`, e.target.checked)}
                  />
                  <span>
                    <Prose text={detail.point} />
                    <span className="mt-1 block text-sm text-pencil">
                      <Prose text={detail.whyRequired} />
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </Area>
      </Sheet>
    </div>
  );
};
