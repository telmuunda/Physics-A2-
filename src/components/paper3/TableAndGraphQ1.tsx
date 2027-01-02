import React, { useEffect, useRef, useState } from 'react';
import { BEST_FIT, checkReciprocal, CURRENT_READINGS, reciprocal, significantFigures } from '../../data/paper3Experiments';
import {
  drawAxisTitle,
  drawGraphPaper,
  INK,
  prepareCanvas,
  useFontsReady,
  useResizeCount,
  useSerifReady,
} from '../../utils/canvas';
import { useTheme } from '../../utils/theme';
import { MathTex } from '../MathTex';
import { Button, Check, PageHeader, Sheet, SimCanvas } from '../ui';
import { NumberAnswer, Stage, Verdict } from './parts';

const { gradient, intercept } = BEST_FIT;
const line = (R: number) => gradient * R + intercept;

/** Corners of the example gradient triangle, read from the line. */
const R1 = 5;
const R2 = 65;

const X_MAX = 70;
const Y_MAX = 30;
/** One heavy graph-paper square is 50 units: 10 Ω across and 5 A⁻¹ up. */
const LEFT = 62;
const TOP = 14;
const PLOT_W = 350;
const PLOT_H = 300;
const WIDTH = 430;
const HEIGHT = 366;

/** Empty axes until `plotted`, so that the points do not give away the values for the table. */
const Graph: React.FC<{ plotted: boolean; showTriangle: boolean }> = ({ plotted, showTriangle }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const fontsReady = useFontsReady();
  const serifReady = useSerifReady();
  const resizes = useResizeCount();

  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, WIDTH, HEIGHT);
    if (!view) return;
    const { ctx } = view;
    const x = (R: number) => LEFT + (R / X_MAX) * PLOT_W;
    const y = (value: number) => TOP + (1 - value / Y_MAX) * PLOT_H;
    const path = (points: [number, number][]) => {
      ctx.beginPath();
      points.forEach(([R, value], i) => (i ? ctx.lineTo(x(R), y(value)) : ctx.moveTo(x(R), y(value))));
      ctx.stroke();
    };

    ctx.fillStyle = INK.paper;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.save();
    ctx.translate(LEFT, TOP);
    drawGraphPaper(ctx, PLOT_W, PLOT_H);
    ctx.restore();

    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5;
    path([
      [0, Y_MAX],
      [0, 0],
      [X_MAX, 0],
    ]);

    ctx.font = view.font(12);
    ctx.fillStyle = INK.ink;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (let value = 0; value <= Y_MAX; value += 5) ctx.fillText(String(value), LEFT - 6, y(value));
    ctx.textAlign = 'center';
    for (let R = 0; R <= X_MAX; R += 10) ctx.fillText(String(R), x(R), TOP + PLOT_H + 14);

    drawAxisTitle(view, [['R', true], [' / Ω']], LEFT + PLOT_W / 2, HEIGHT - 12);
    ctx.save();
    ctx.translate(14, TOP + PLOT_H / 2);
    ctx.rotate(-Math.PI / 2);
    drawAxisTitle(view, [['(1/'], ['I', true], [') / A⁻¹']], 0, 0);
    ctx.restore();

    if (!plotted) return;

    if (showTriangle) {
      ctx.strokeStyle = INK.pencil;
      ctx.lineWidth = 1.5;
      path([
        [R1, line(R1)],
        [R2, line(R1)],
        [R2, line(R2)],
      ]);
    }

    ctx.strokeStyle = INK.velocity;
    ctx.lineWidth = 1.5;
    path([
      [0, line(0)],
      [X_MAX, line(X_MAX)],
    ]);

    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.25;
    for (const { R, mA } of CURRENT_READINGS) {
      const px = x(R);
      const py = y(reciprocal(mA));
      ctx.beginPath();
      ctx.moveTo(px - 4, py - 4);
      ctx.lineTo(px + 4, py + 4);
      ctx.moveTo(px - 4, py + 4);
      ctx.lineTo(px + 4, py - 4);
      ctx.stroke();
    }
  }, [fontsReady, theme, serifReady, resizes, plotted, showTriangle]);

  return (
    <SimCanvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      label={
        plotted
          ? `Graph of 1/I against R with six points and a straight line of best fit. The line passes through (${R1}, ${line(R1).toFixed(1)}) and (${R2}, ${line(R2).toFixed(1)}), and meets the vertical axis at ${intercept.toFixed(1)}.`
          : `Empty axes: R from 0 to ${X_MAX} Ω across, and 1/I from 0 to ${Y_MAX} A⁻¹ up.`
      }
    />
  );
};

const advice = (verdict: 'figures' | 'rounding' | 'value', mA: string) => {
  const figures = significantFigures(mA);
  if (verdict === 'figures') {
    return `Right value, wrong number of figures. The current has ${figures}, so give ${figures} (or ${figures + 1}).`;
  }
  if (verdict === 'rounding') return 'Close, but not rounded correctly.';
  return 'Convert the current to amperes, then find 1/I.';
};

export const TableAndGraphQ1: React.FC = () => {
  useTheme(); // the key beside the triangle option is drawn in INK
  const [entries, setEntries] = useState<string[]>(CURRENT_READINGS.map(() => ''));
  const [checked, setChecked] = useState(false);
  const [plotted, setPlotted] = useState(false);
  const [showTriangle, setShowTriangle] = useState(false);

  const verdicts = CURRENT_READINGS.map(({ mA }, i) => checkReciprocal(entries[i], mA));
  const correct = verdicts.filter((v) => v === 'right').length;
  const filled = entries.filter((entry) => entry.trim()).length;

  return (
    <div>
      <PageHeader title="Table and graph">
        In Paper 3, Question 1 you take readings, tabulate them, plot a graph and use it to find two constants. Here
        the readings are taken for you. Complete the rest as you would in the exam.
      </PageHeader>

      <Sheet as="article" className="!pb-0">
        <div className="mb-8 flex gap-4 font-serif text-lg sm:gap-6">
          <span className="font-semibold">1</span>
          <div className="min-w-0 max-w-[70ch] flex-1 space-y-3">
            <p>
              A resistor of resistance <var>R</var> is connected in series with a battery and an ammeter. The current{' '}
              <var>I</var> is measured for six different resistors. It is suggested that <var>I</var> and <var>R</var>{' '}
              are related by
            </p>
            <p className="text-center">
              <MathTex math="\dfrac{1}{I} = aR + b" />
            </p>
            <p>
              where <var>a</var> and <var>b</var> are constants.
            </p>
          </div>
        </div>

        <Stage
          title="Complete the table"
          marks={5}
          note={
            <>
              <p>
                Marks are given for a wide range of values, a quantity and unit in every heading, consistent raw
                readings, significant figures, and correct calculation. The readings and headings are done for you here.
              </p>
              <p>
                Give each calculated value to the same number of significant figures as the raw reading, or one more.
                Check each row, because the currents do not all have the same number.
              </p>
            </>
          }
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setChecked(true);
              setPlotted(true);
            }}
          >
            <table className="w-full max-w-[36rem] border-collapse text-left tabular-nums">
              <caption className="sr-only">Resistance, current and the reciprocal of the current</caption>
              <thead>
                <tr className="border-b-2 border-ink font-serif">
                  <th scope="col" className="py-2 pr-4 font-semibold whitespace-nowrap">
                    <var>R</var> / Ω
                  </th>
                  <th scope="col" className="py-2 pr-4 font-semibold whitespace-nowrap">
                    <var>I</var> / mA
                  </th>
                  <th scope="col" className="w-full py-2 font-semibold whitespace-nowrap">
                    (1/<var>I</var>) / A⁻¹
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {CURRENT_READINGS.map(({ R, mA }, i) => {
                  const verdict = verdicts[i];
                  return (
                    <tr key={R}>
                      <td className="py-2 pr-4 align-top leading-[2.75rem]">{R}</td>
                      <td className="py-2 pr-4 align-top leading-[2.75rem]">{mA}</td>
                      <td className="py-2">
                        <input
                          aria-label={`1/I in A⁻¹ when R is ${R} Ω`}
                          inputMode="decimal"
                          autoComplete="off"
                          value={entries[i]}
                          onChange={(e) => {
                            setEntries((prev) => prev.map((old, j) => (j === i ? e.target.value : old)));
                            setChecked(false);
                          }}
                          className="min-h-11 w-28 rounded-md border border-edge bg-paper px-3 text-base text-pen"
                        />
                        {checked && (
                          <div className="mt-1 text-sm">
                            <Verdict right={verdict === 'right'}>
                              {verdict === 'right' ? (
                                'Correct'
                              ) : (
                                <>
                                  <strong className="font-semibold">
                                    {reciprocal(mA).toPrecision(significantFigures(mA))}.
                                  </strong>{' '}
                                  {advice(verdict, mA)}
                                </>
                              )}
                            </Verdict>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button type="submit" variant="primary" disabled={filled < CURRENT_READINGS.length}>
                Check my table
              </Button>
              <p role="status" className="text-pencil">
                {checked
                  ? `${correct} of ${CURRENT_READINGS.length} values correct`
                  : `${filled} of ${CURRENT_READINGS.length} filled in`}
              </p>
            </div>
          </form>
        </Stage>

        <Stage
          title="Plot the graph"
          marks={4}
          note={
            <>
              <p>
                Choose scales that are easy to read, such as 1, 2 or 5 to a large square, so that the points fill at
                least half the grid each way. Label both axes with quantity and unit.
              </p>
              <p>
                Draw small, sharp crosses to within half a small square. Then draw one thin straight line with the
                points balanced on either side along its whole length.
              </p>
            </>
          }
        >
          <div className="max-w-[40rem]">
            <Graph plotted={plotted} showTriangle={showTriangle} />
            {plotted ? (
              <Check
                label="Show a large gradient triangle"
                checked={showTriangle}
                onChange={setShowTriangle}
                swatch={INK.pencil}
              />
            ) : (
              <p className="mt-2 text-pencil">
                Plot your own graph on paper first. The points and line appear here when you check your table.
              </p>
            )}
          </div>
        </Stage>

        <Stage
          title="Read the line"
          marks={2}
          note={
            <p>
              Read two points from the line, more than half its length apart, to within half a small square. Do not use
              points from the table unless they lie on the line. Read the intercept straight from the axis only because this axis starts at{' '}
              <var className="font-serif">R</var> = 0. Otherwise use <var className="font-serif">c</var> = y −{' '}
              <var className="font-serif">m</var>x.
            </p>
          }
        >
          <NumberAnswer
            label="Gradient"
            value={Number(gradient.toFixed(3))}
            tolerance={0.05}
            working={
              <MathTex
                math={`\\frac{${line(R2).toFixed(1)} - ${line(R1).toFixed(1)}}{${R2} - ${R1}} = ${((Number(line(R2).toFixed(1)) - Number(line(R1).toFixed(1))) / (R2 - R1)).toFixed(3)}`}
              />
            }
          />
          <NumberAnswer
            label="y-intercept"
            value={Number(intercept.toFixed(1))}
            tolerance={0.5 / intercept}
            working={`The line meets the axis at ${intercept.toFixed(1)}. Half a small square either way is accepted.`}
          />
        </Stage>

        <Stage
          title="Find the constants"
          marks={2}
          note={
            <p>
              Compare the equation with y = mx + c. The constants are your gradient and intercept, so copy the values
              across and add units. Work the units out from the axes. Usually one mark is for both values and one for both
              units.
            </p>
          }
        >
          <NumberAnswer
            label={
              <>
                <var className="font-serif">a</var>, with its unit
              </>
            }
            value={Number(gradient.toFixed(3))}
            unit="A⁻¹ Ω⁻¹"
            tolerance={0.05}
            working={`a is the gradient: ${gradient.toFixed(2)} A⁻¹ Ω⁻¹. The unit is the y-axis unit divided by the x-axis unit, which is the same as V⁻¹.`}
          />
          <NumberAnswer
            label={
              <>
                <var className="font-serif">b</var>, with its unit
              </>
            }
            value={Number(intercept.toFixed(1))}
            unit="A⁻¹"
            tolerance={0.5 / intercept}
            working={`b is the intercept: ${intercept.toFixed(1)} A⁻¹. It has the unit of the y-axis.`}
          />
        </Stage>

        <p className="max-w-[70ch] border-t border-rule py-8 text-pencil">
          These stages carry 13 of the 20 marks. The rest are mainly for taking the readings yourself: setting up the
          circuit and collecting six sets of values without help. The exact split varies from paper to paper.
        </p>
      </Sheet>
    </div>
  );
};
