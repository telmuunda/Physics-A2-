import React, { useEffect, useRef, useState } from 'react';
import { ANALYSIS_SCENARIOS } from '../../data/paper5Scenarios';
import { CanvasView, drawGraphPaper, drawLabel, INK, prepareCanvas, useFontsReady } from '../../utils/canvas';
import { typeset } from '../../utils/typeset';
import { MathTex } from '../MathTex';
import { Check, Marks, PageHeader, Sheet, SimCanvas } from '../ui';

const scenario = ANALYSIS_SCENARIOS[0];
const { bestFitGradient, worstFitGradient, bestFitIntercept, worstFitIntercept, finalTargetConstant } = scenario;

/** The fixed resistor given in the question, in kΩ. */
const RESISTANCE = 82;

const best = (t: number) => bestFitGradient * t + bestFitIntercept;
const worst = (t: number) => worstFitGradient * t + worstFitIntercept;

/** Corners of the gradient triangle, read from the line itself. */
const T1 = 5;
const T2 = 65;

const deltaM = Math.abs(bestFitGradient - worstFitGradient);
const deltaC = Math.abs(bestFitIntercept - worstFitIntercept);
const percentM = (deltaM / Math.abs(bestFitGradient)) * 100;
const v0 = Math.exp(bestFitIntercept);
const v0Worst = Math.exp(worstFitIntercept);

/** Uncertainty to one significant figure, value to the same decimal place: 6.04e-4 ± 0.39e-4 gives (6.0 ± 0.4) × 10⁻⁴. */
function quote(value: number, uncertainty: number) {
  const power = Math.floor(Math.log10(Math.abs(value)));
  const scaledUncertainty = uncertainty / 10 ** power;
  const places = Math.max(0, -Math.floor(Math.log10(scaledUncertainty)));
  return {
    value: (value / 10 ** power).toFixed(places),
    uncertainty: scaledUncertainty.toFixed(places),
    power,
  };
}

const capacitance = quote(finalTargetConstant.bestValue, finalTargetConstant.uncertainty);
const inPower = (value: number) => (value / 10 ** capacitance.power).toFixed(2);

const Y_MIN = 0.8;
const Y_MAX = 2.6;
const T_MAX = 70;
/** One heavy graph-paper square, in canvas units. */
const SQUARE = 50;
/** Heavy squares are 0.2 up the page in both layouts. Across, they are 5 s when wide and 10 s when narrow. */
const WIDE = { width: 800, height: 514, left: 72, top: 14, secondsPerSquare: 5 };
const NARROW = { width: 430, height: 528, left: 66, top: 14, secondsPerSquare: 10 };

/** Axis titles follow the exam convention: quantity in italics, unit upright. */
function drawAxisTitle(view: CanvasView, parts: [text: string, italic?: boolean][], x: number, y: number) {
  const { ctx } = view;
  const size = Math.max(17, 13 * view.k);
  const font = (italic?: boolean) => `${italic ? 'italic ' : ''}${size}px "STIX Two Text Variable", Georgia, serif`;
  const widths = parts.map(([text, italic]) => {
    ctx.font = font(italic);
    return ctx.measureText(text).width;
  });
  let at = x - widths.reduce((sum, w) => sum + w, 0) / 2;
  ctx.fillStyle = INK.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  parts.forEach(([text, italic], i) => {
    ctx.font = font(italic);
    ctx.fillText(text, at, y);
    at += widths[i];
  });
}

const V = () => <var className="font-serif">V</var>;

/** Left-aligned worked lines, scrolling on their own if a line is wider than the page. */
const Working: React.FC<{ lines: string[] }> = ({ lines }) => (
  <div className="overflow-x-auto overflow-y-hidden py-1 text-sm sm:text-base">
    <MathTex math={`\\displaystyle\\begin{aligned}${lines.join('\\\\[1em]')}\\end{aligned}`} />
  </div>
);

const Step: React.FC<{ title: string; note: React.ReactNode; children: React.ReactNode }> = ({
  title,
  note,
  children,
}) => (
  <section className="grid gap-x-10 gap-y-4 border-t border-rule py-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
    <div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-pencil">{note}</p>
    </div>
    <div className="min-w-0">{children}</div>
  </section>
);

export const AnalysisEvaluationQ2: React.FC = () => {
  const [showBestFit, setShowBestFit] = useState(true);
  const [showWorstFit, setShowWorstFit] = useState(true);
  const [showErrorBars, setShowErrorBars] = useState(true);
  const [showTriangle, setShowTriangle] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cssWidth, setCssWidth] = useState(0);
  const [serifReady, setSerifReady] = useState(false);
  const fontsReady = useFontsReady();
  const layout = cssWidth > 0 && cssWidth < 520 ? NARROW : WIDE;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => setCssWidth(canvas.clientWidth));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let live = true;
    const face = '17px "STIX Two Text Variable"';
    Promise.all([document.fonts.load(face), document.fonts.load(`italic ${face}`)])
      .catch(() => undefined)
      .then(() => live && setSerifReady(true));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const { width, height, left, top, secondsPerSquare } = layout;
    const view = prepareCanvas(canvasRef.current, width, height);
    if (!view) return;
    const { ctx, k } = view;

    const plotW = (T_MAX / secondsPerSquare) * SQUARE;
    const plotH = ((Y_MAX - Y_MIN) / 0.2) * SQUARE;
    const x = (t: number) => left + (t / secondsPerSquare) * SQUARE;
    const y = (lnV: number) => top + ((Y_MAX - lnV) / 0.2) * SQUARE;
    const line = (points: [number, number][]) => {
      ctx.beginPath();
      points.forEach(([t, lnV], i) => (i ? ctx.lineTo(x(t), y(lnV)) : ctx.moveTo(x(t), y(lnV))));
      ctx.stroke();
    };

    ctx.fillStyle = INK.paper;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(left, top);
    drawGraphPaper(ctx, plotW, plotH);
    ctx.restore();

    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5;
    line([
      [0, Y_MAX],
      [0, Y_MIN],
      [T_MAX, Y_MIN],
    ]);

    ctx.font = view.font(14);
    ctx.fillStyle = INK.ink;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 9; i++) ctx.fillText((Y_MIN + i * 0.2).toFixed(1), left - 7, y(Y_MIN + i * 0.2));
    ctx.textAlign = 'center';
    for (let t = 0; t <= T_MAX; t += 10) ctx.fillText(String(t), x(t), top + plotH + 7 + 8 * k);

    drawAxisTitle(view, [['t', true], [' / s']], left + plotW / 2, height - 11 * k);
    ctx.save();
    ctx.translate(10 * k, top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    drawAxisTitle(view, [['ln ('], ['V', true], [' / V)']], 0, 0);
    ctx.restore();

    if (showTriangle) {
      ctx.strokeStyle = INK.pencil;
      ctx.lineWidth = 1.5;
      line([
        [T1, best(T1)],
        [T1, best(T2)],
        [T2, best(T2)],
      ]);
      drawLabel(view, `${(best(T2) - best(T1)).toFixed(3).replace('-', '−')}`, x(T1) + 9, y(1.6), {
        color: INK.pencil,
        size: 14,
      });
      drawLabel(view, `${T2 - T1} s`, x((T1 + T2) / 2), y(best(T2)) + 14 * k, {
        color: INK.pencil,
        size: 14,
        align: 'center',
      });
    }

    const leader = (color: string, from: [number, number], to: [number, number]) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      line([from, to]);
    };

    if (showWorstFit) {
      ctx.strokeStyle = INK.opposing;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      line([
        [0, worst(0)],
        [T_MAX, worst(T_MAX)],
      ]);
      ctx.setLineDash([]);
      leader(INK.opposing, [14, 2.46], [3, worst(3)]);
      drawLabel(view, 'worst acceptable line', x(14) + 4, y(2.46), { color: INK.opposing, size: 15, weight: 600 });
    }

    if (showBestFit) {
      ctx.strokeStyle = INK.velocity;
      ctx.lineWidth = 2;
      line([
        [0, best(0)],
        [T_MAX, best(T_MAX)],
      ]);
      leader(INK.velocity, [60, 1.5], [67, best(67)]);
      drawLabel(view, 'line of best fit', x(60) + 6, y(1.54), {
        color: INK.velocity,
        size: 15,
        weight: 600,
        align: 'center',
      });
    }

    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5;
    for (const row of scenario.tableData) {
      const cx = x(row.calcX);
      const cy = y(row.calcY);
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 4);
      ctx.lineTo(cx + 4, cy + 4);
      ctx.moveTo(cx - 4, cy + 4);
      ctx.lineTo(cx + 4, cy - 4);
      if (showErrorBars) {
        const high = y(row.calcY + row.calcUncertY);
        const low = y(row.calcY - row.calcUncertY);
        ctx.moveTo(cx, high);
        ctx.lineTo(cx, low);
        ctx.moveTo(cx - 5, high);
        ctx.lineTo(cx + 5, high);
        ctx.moveTo(cx - 5, low);
        ctx.lineTo(cx + 5, low);
      }
      ctx.stroke();
    }
  }, [layout, cssWidth, fontsReady, serifReady, showBestFit, showWorstFit, showErrorBars, showTriangle]);

  return (
    <div>
      <PageHeader title="Analysis">
        Question 2 gives you readings from an experiment and 15 marks for what you do with them. Follow one worked
        example from the table to a final constant with its uncertainty.
      </PageHeader>

      <Sheet as="article" className="!pb-0">
        <div className="flex gap-4 font-serif text-lg sm:gap-6">
          <span className="font-semibold">2</span>
          <div className="min-w-0 max-w-[70ch] flex-1">
            <p>{typeset(scenario.context.split(' The relationship')[0]).replace(/R = (\d+) kΩ/, 'R\u00a0=\u00a0$1\u00a0kΩ')}</p>
            <p className="mt-3">It is suggested that the relationship is</p>
            <p className="my-3 text-center">
              <MathTex math="V = V_0\, e^{-t/RC}" />
            </p>
            <p>
              where <var>C</var> is the capacitance and <var>V</var>
              <sub>0</sub> is the initial potential difference.
            </p>
          </div>
        </div>

        <section className="mt-8 grid gap-x-10 gap-y-5 border-t border-rule py-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <div>
            <h2 className="text-lg font-semibold">Complete the table</h2>
            <p className="mt-2 text-pencil">
              Decimal places in ln&nbsp;(<V /> / V) follow the significant figures in <V />. Each <V /> has 2 significant
              figures, so give its logarithm to 2 or 3 decimal places.
            </p>
            <p className="mt-3 text-pencil">
              The absolute uncertainty in the logarithm is the fractional uncertainty in <V />: Δ
              <V /> / <V />.
            </p>
          </div>
          <div className="min-w-0">
            <div className="overflow-x-auto">
              <table className="w-full max-w-[34rem] border-collapse text-left tabular-nums">
                <caption className="sr-only">
                  Time, potential difference and its natural logarithm, each with its absolute uncertainty
                </caption>
                <thead>
                  <tr className="border-b-2 border-ink font-serif">
                    <th scope="col" className="py-2 pr-4 font-semibold whitespace-nowrap">
                      <var>t</var> / s
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold whitespace-nowrap">
                      <var>V</var> / V
                    </th>
                    <th scope="col" className="py-2 font-semibold whitespace-nowrap">
                      ln (<var>V</var> / V)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {scenario.tableData.map((row) => (
                    <tr key={row.index}>
                      <td className="py-2 pr-4">{row.rawX}</td>
                      <td className="py-2 pr-4 whitespace-nowrap">
                        {row.rawY.toFixed(1)} ± {row.uncertY.toFixed(1)}
                      </td>
                      <td className="py-2 font-medium whitespace-nowrap text-pen">
                        {row.calcY.toFixed(3)} ± {row.calcUncertY.toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 max-w-[34rem] text-right font-serif text-lg">
              <Marks n={3} />
            </p>
          </div>
        </section>

        <section className="border-t border-rule py-8">
          <h2 className="text-lg font-semibold">Plot the graph</h2>
          <p className="mt-2 max-w-[65ch] text-pencil">
            Taking logarithms gives a straight line. Plot ln&nbsp;(<V /> / V) against <var className="font-serif">t</var>:
            the gradient is −1/<var className="font-serif">RC</var> and the{' '}
            <span className="whitespace-nowrap">y-intercept</span> is ln&nbsp;(
            <V />
            <sub>0</sub> / V).
          </p>
          <div className="mt-5 grid gap-x-8 gap-y-3 lg:grid-cols-[minmax(0,1fr)_13rem]">
            <SimCanvas
              ref={canvasRef}
              width={layout.width}
              height={layout.height}
              label={`Graph of ln(V / V) against t from 0 to 70 seconds. The line of best fit falls from ${bestFitIntercept} at t = 0 to ${best(T_MAX).toFixed(3)} at t = 70 s. The worst acceptable line is steeper.`}
            />
            <div className="space-y-4">
              <fieldset className="flex flex-wrap gap-x-5 lg:flex-col">
                <legend className="text-sm text-pencil">Show on the graph</legend>
                <Check
                  label="Line of best fit"
                  checked={showBestFit}
                  onChange={setShowBestFit}
                  swatch={INK.velocity}
                />
                <Check
                  label="Worst acceptable line"
                  checked={showWorstFit}
                  onChange={setShowWorstFit}
                  swatch={INK.opposing}
                />
                <Check label="Error bars" checked={showErrorBars} onChange={setShowErrorBars} swatch={INK.ink} />
                <Check
                  label="Gradient triangle"
                  checked={showTriangle}
                  onChange={setShowTriangle}
                  swatch={INK.pencil}
                />
              </fieldset>
              <p className="max-w-[60ch] text-sm text-pencil">
                The worst acceptable line is the steepest or shallowest straight line that passes through every error bar.
                Label it on your graph.
              </p>
            </div>
          </div>
        </section>

        <Step
          title="Find the gradient"
          note="Read two points from the line itself, more than half its length apart. Points copied from the table lose the mark."
        >
          <Working
            lines={[
              `m_{\\text{best}} &= \\frac{${best(T2).toFixed(3)} - ${best(T1).toFixed(3)}}{${T2} - ${T1}} = ${bestFitGradient.toFixed(4)}\\ \\text{s}^{-1}`,
              `m_{\\text{worst}} &= \\frac{${worst(T2).toFixed(3)} - ${worst(T1).toFixed(3)}}{${T2} - ${T1}} = ${worstFitGradient.toFixed(4)}\\ \\text{s}^{-1}`,
              `\\Delta m &= \\lvert m_{\\text{best}} - m_{\\text{worst}} \\rvert = ${deltaM.toFixed(4)}\\ \\text{s}^{-1}`,
              `\\frac{\\Delta m}{\\lvert m \\rvert} &= ${percentM.toFixed(1)}\\%`,
            ]}
          />
        </Step>

        <Step
          title="Find the y-intercept"
          note="The time axis starts at zero, so both intercepts can be read straight from the graph. A logarithm has no unit, but the potential difference you get from it does."
        >
          <Working
            lines={[
              `c_{\\text{best}} &= ${bestFitIntercept.toFixed(3)} \\qquad c_{\\text{worst}} = ${worstFitIntercept.toFixed(3)}`,
              `\\Delta c &= ${deltaC.toFixed(3)}`,
              `V_0 &= e^{${bestFitIntercept.toFixed(3)}} = ${v0.toFixed(1)}\\ \\text{V}`,
              `\\Delta V_0 &= e^{${worstFitIntercept.toFixed(3)}} - e^{${bestFitIntercept.toFixed(3)}} = ${Math.abs(v0Worst - v0).toFixed(1)}\\ \\text{V}`,
            ]}
          />
        </Step>

        <Step
          title="Find the capacitance"
          note="Give the uncertainty to one significant figure and the value to the same decimal place. Leaving out the unit, F or μF, loses the mark."
        >
          <Working
            lines={[
              `C &= -\\frac{1}{mR}`,
              `&= \\frac{1}{${Math.abs(bestFitGradient).toFixed(4)} \\times ${RESISTANCE} \\times 10^{3}}`,
              `&= ${inPower(finalTargetConstant.bestValue)} \\times 10^{${capacitance.power}}\\ \\text{F}`,
              `\\Delta C &= ${percentM.toFixed(1)}\\% \\text{ of } C = ${inPower(finalTargetConstant.uncertainty)} \\times 10^{${capacitance.power}}\\ \\text{F}`,
            ]}
          />
          <p className="mt-4 inline-block border-b-4 border-double border-ink pb-1 text-lg">
            <MathTex
              math={`C = (${capacitance.value} \\pm ${capacitance.uncertainty}) \\times 10^{${capacitance.power}}\\ \\text{F}`}
            />
          </p>
        </Step>
      </Sheet>
    </div>
  );
};
