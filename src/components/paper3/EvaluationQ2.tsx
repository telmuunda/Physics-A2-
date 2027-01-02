import React, { useState } from 'react';
import { BOUNCES, IMPROVEMENTS, K_DIFFERENCE, LIMITATIONS, Statement } from '../../data/paper3Experiments';
import { MathTex } from '../MathTex';
import { Button, Choice, PageHeader, Sheet } from '../ui';
import { NumberAnswer, Stage, Verdict } from './parts';

const [first, second] = BOUNCES;
/** To 3 significant figures, rounding half up: 0.6625 is 0.663, where toFixed gives 0.662. */
const showK = (k: number) => (Math.round(k * 1000 + 1e-9) / 1000).toFixed(3);
const PICKS = 4;

/** Pick four statements, then see which would earn a mark and why. */
const Pick: React.FC<{ legend: string; statements: Statement[] }> = ({ legend, statements }) => {
  const [picked, setPicked] = useState<number[]>([]);
  const [marked, setMarked] = useState(false);
  const score = picked.filter((i) => statements[i].earns).length;

  return (
    <div>
      <fieldset>
        <legend className="mb-2">{legend}</legend>
        <ul className="divide-y divide-rule border-y border-rule">
          {statements.map((statement, i) => {
            const isPicked = picked.includes(i);
            return (
              <li key={statement.text} className="py-1">
                <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
                  <input
                    type="checkbox"
                    className="mt-1 size-[1.125rem] shrink-0"
                    checked={isPicked}
                    disabled={marked || (!isPicked && picked.length === PICKS)}
                    onChange={() =>
                      setPicked((prev) => (prev.includes(i) ? prev.filter((j) => j !== i) : [...prev, i]))
                    }
                  />
                  <span>{statement.text}</span>
                </label>
                {marked && (
                  <div className="pb-2 pl-7 text-sm">
                    <Verdict right={statement.earns}>
                      <strong className="font-semibold">{statement.earns ? 'Earns a mark.' : 'No mark.'}</strong>{' '}
                      {statement.reason}
                    </Verdict>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        {marked ? (
          <Button
            onClick={() => {
              setPicked([]);
              setMarked(false);
            }}
          >
            Try again
          </Button>
        ) : (
          <Button variant="primary" disabled={picked.length < PICKS} onClick={() => setMarked(true)}>
            Mark my choices
          </Button>
        )}
        <p role="status" className="tabular-nums">
          {marked ? (
            <strong className="font-semibold">
              {score} of {PICKS} marks
            </strong>
          ) : (
            <span className="text-pencil">
              {picked.length} of {PICKS} chosen
            </span>
          )}
        </p>
      </div>
    </div>
  );
};

const K = ({ n }: { n: number }) => (
  <>
    <var className="font-serif">k</var>
    <sub>{n}</sub>
  </>
);

export const EvaluationQ2: React.FC = () => {
  const [conclusion, setConclusion] = useState<'yes' | 'no' | ''>('');

  return (
    <div>
      <PageHeader title="Evaluation">
        In Paper 3, Question 2 the experiment is hard to do well, and that is the point. You use two sets of readings to
        test a relationship, then say what limited them and how to improve it.
      </PageHeader>

      <Sheet as="article" className="!pb-0">
        <div className="mb-8 flex gap-4 font-serif text-lg sm:gap-6">
          <span className="font-semibold">2</span>
          <div className="min-w-0 max-w-[70ch] flex-1 space-y-3">
            <p>
              A ball is released from rest at a height <var>H</var> above the bench. It rebounds to a maximum height{' '}
              <var>h</var>, judged by eye against a metre rule. It is suggested that
            </p>
            <p className="text-center">
              <MathTex math="h = kH" />
            </p>
            <p>
              where <var>k</var> is a constant.
            </p>
            <table className="w-full max-w-[28rem] border-collapse text-left tabular-nums">
              <caption className="sr-only">Release height and three readings of the rebound height, with their mean</caption>
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    <var>H</var> / cm
                  </th>
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    <var>h</var> / cm
                  </th>
                  <th scope="col" className="py-2 font-semibold">
                    mean <var>h</var> / cm
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {BOUNCES.map((row) => (
                  <tr key={row.H}>
                    <td className="py-2 pr-4">{row.H.toFixed(1)}</td>
                    <td className="py-2 pr-4">{row.h.join(', ')}</td>
                    <td className="py-2">{row.mean.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <Stage
          title="Estimate the uncertainty"
          marks={1}
          note={
            <p>
              The uncertainty is set by how well you can judge the height, not by the 1 mm divisions on the rule. With
              repeated readings, use half the range.
            </p>
          }
        >
          <NumberAnswer
            label={
              <>
                Percentage uncertainty in the first value of <var className="font-serif">h</var>
              </>
            }
            value={Number(first.percent.toFixed(1))}
            unit="%"
            tolerance={0.08}
            working={`Half the range is ${first.halfRange} cm, so the percentage uncertainty is ${first.halfRange} / ${first.mean} × 100 = ${first.percent.toFixed(1)}%.`}
          />
        </Stage>

        <Stage
          title="Find k twice"
          marks={2}
          note={
            <p>
              Give <var className="font-serif">k</var> to the number of significant figures in the least precise raw
              value, and name the quantities when you justify it. Here <var className="font-serif">h</var> has 2 and{' '}
              <var className="font-serif">H</var> has 3, so give 2 (or 3). “The same as my raw data” is not
              enough. One mark is usually for both values of <var className="font-serif">k</var>, and one for the
              justification.
            </p>
          }
        >
          {BOUNCES.map((row, i) => (
            <NumberAnswer
              key={row.H}
              label={
                <>
                  <K n={i + 1} />, from <var className="font-serif">H</var> = {row.H.toFixed(1)} cm
                </>
              }
              value={row.k}
              unit=""
              tolerance={0.011}
              figures={[2, 3]}
              working={`k = h / H = ${row.mean} / ${row.H.toFixed(1)} = ${showK(row.k)}. It has no unit.`}
            />
          ))}
        </Stage>

        <Stage
          title="Test the relationship"
          marks={1}
          note={
            <p>
              Compare the percentage difference between the two values of <var className="font-serif">k</var> with a
              stated criterion, such as the percentage uncertainty you have just found. Saying only that the values are
              “close” is not enough.
            </p>
          }
        >
          <NumberAnswer
            label={
              <>
                Percentage difference between <K n={1} /> and <K n={2} />
              </>
            }
            value={Number(K_DIFFERENCE.toFixed(1))}
            unit="%"
            tolerance={0.15}
            working={`(${showK(second.k)} − ${showK(first.k)}) / ${showK(first.k)} × 100 = ${K_DIFFERENCE.toFixed(1)}%. Dividing by the other value, or by the mean, is accepted too.`}
          />
          <div>
            <Choice<'yes' | 'no' | ''>
              label="With the uncertainty in h as the criterion, do the results support the relationship?"
              value={conclusion}
              onChange={setConclusion}
              options={[
                { value: 'yes', label: 'Yes' },
                { value: 'no', label: 'No' },
              ]}
            />
            <div role="status" className="mt-3 max-w-[60ch]">
              {conclusion && (
                <Verdict right={conclusion === 'no'}>
                  The percentage difference of {K_DIFFERENCE.toFixed(0)}% is greater than the{' '}
                  {first.percent.toFixed(0)}% uncertainty in <var className="font-serif">h</var>, so the results do not
                  support the relationship. Another stated criterion, such as 10%, is usually accepted if your conclusion
                  follows from it.
                </Verdict>
              )}
            </div>
          </div>
        </Stage>

        <Stage
          title="Describe the limitations"
          marks={4}
          note={
            <>
              <p>Name the quantity affected and give the reason it is hard to measure.</p>
              <p>Learn the pattern: “It is difficult to measure … because …”</p>
            </>
          }
        >
          <Pick legend="Choose four sources of uncertainty or limitations that earn a mark." statements={LIMITATIONS} />
        </Stage>

        <Stage
          title="Suggest improvements"
          marks={4}
          note={
            <p>
              Give a specific change of apparatus or method, and say how it is used. Each improvement should answer one
              of the limitations.
            </p>
          }
        >
          <Pick legend="Choose four improvements that earn a mark." statements={IMPROVEMENTS} />
        </Stage>

        <p className="max-w-[70ch] border-t border-rule py-8 text-pencil">
          These stages carry 12 of the 20 marks, 8 of them for limitations and improvements. The rest are for your own
          measurements and calculations. The exact split varies from paper to paper.
        </p>
      </Sheet>
    </div>
  );
};
