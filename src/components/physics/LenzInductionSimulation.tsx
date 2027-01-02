import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { MathTex } from '../MathTex';
import { Button, Note, PlayButton, Readouts, SimCanvas, SimLayout, Slider } from '../ui';
import {
  INK,
  drawGraphPaper,
  drawLabel,
  drawVector,
  prepareCanvas,
  startsPlaying,
  useFontsReady,
} from '../../utils/canvas';
import { useTheme } from '../../utils/theme';

const W = 800;
const H = 450;

const ROD_LENGTH = 0.8; // m, between the rails
const ROD_MASS = 0.5; // kg
const ROD_START = 180; // canvas units
const ROD_END = 680;
/** Canvas units the rod moves for each metre. Slow enough to read the labels at the default settings. */
const UNITS_PER_METRE = 10;

export const LenzInductionSimulation: React.FC = () => {
  const [bField, setBField] = useState<number>(2.0); // T
  const [resistance, setResistance] = useState<number>(4.0); // Ω
  const [pullForce, setPullForce] = useState<number>(10.0); // N
  const [vectorScale, setVectorScale] = useState<number>(2.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(startsPlaying);

  const [rodPos, setRodPos] = useState<number>(ROD_START); // canvas units
  const [rodVel, setRodVel] = useState<number>(0); // m/s

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theme = useTheme();
  const fontsReady = useFontsReady();

  // Terminal velocity: F_pull = (B^2 L^2 v) / R  =>  v_term = (F_pull * R) / (B^2 L^2)
  const bL = bField * ROD_LENGTH;
  const terminalVelocity = (pullForce * resistance) / (bL * bL);

  const inducedEmf = bL * rodVel;
  const inducedCurrent = inducedEmf / resistance;
  const brakingForce = bL * inducedCurrent; // F = BIL

  const mechanicalPower = pullForce * rodVel;
  const electricalPower = inducedCurrent * inducedCurrent * resistance;

  const handleReset = () => {
    setRodPos(ROD_START);
    setRodVel(0);
  };

  // Physics animation loop
  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.03);
      lastTime = time;

      setRodVel((v) => {
        // Net force: F_net = F_pull - F_mag
        const currentBraking = (bL * bL * v) / resistance;
        const accel = (pullForce - currentBraking) / ROD_MASS;
        return Math.max(0, v + accel * dt);
      });

      setRodPos((x) => {
        const nextX = x + rodVel * UNITS_PER_METRE * dt;
        // At the end of the rails, carry on from the start
        return nextX > ROD_END ? ROD_START : nextX;
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [bL, isPlaying, pullForce, resistance, rodVel]);

  // Canvas drawing
  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    const { ctx, k } = view;
    const bold = Math.min(k, 1.6);

    drawGraphPaper(ctx, W, H);

    const left = 100;
    const right = 740;
    const top = 140;
    const bottom = 320;
    const middle = (top + bottom) / 2;

    // Magnetic field into the page
    ctx.strokeStyle = INK.pencil;
    ctx.lineWidth = 1.2 * bold;
    const arm = 4 * Math.min(k, 1.5);
    for (let x = left + 50; x < right; x += 50) {
      for (let y = top - 40; y <= bottom + 40; y += 65) {
        ctx.beginPath();
        ctx.moveTo(x - arm, y - arm);
        ctx.lineTo(x + arm, y + arm);
        ctx.moveTo(x + arm, y - arm);
        ctx.lineTo(x - arm, y + arm);
        ctx.stroke();
      }
    }
    drawLabel(view, 'magnetic field into the page', right, bottom + 76, { color: INK.pencil, align: 'right' });

    // Rails, joined through the resistor
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 3 * bold;
    ctx.beginPath();
    ctx.moveTo(right, top);
    ctx.lineTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();
    ctx.fillStyle = INK.paper;
    ctx.lineWidth = 2 * bold;
    ctx.fillRect(left - 11, middle - 32, 22, 64);
    ctx.strokeRect(left - 11, middle - 32, 22, 64);
    drawLabel(view, 'R', left - 24, middle, { align: 'right', weight: 600 });

    // Sliding rod
    ctx.fillStyle = INK.shade;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5 * bold;
    ctx.fillRect(rodPos - 7, top - 22, 14, bottom - top + 44);
    ctx.strokeRect(rodPos - 7, top - 22, 14, bottom - top + 44);

    // Induced current: up the rod, back through the resistor
    if (rodVel > 0.1) {
      const arrow = 9 * bold;
      ctx.fillStyle = INK.ink;
      const head = (x: number, y: number, dx: number, dy: number) => {
        ctx.beginPath();
        ctx.moveTo(x + dx * arrow, y + dy * arrow);
        ctx.lineTo(x - dy * arrow * 0.7, y + dx * arrow * 0.7);
        ctx.lineTo(x + dy * arrow * 0.7, y - dx * arrow * 0.7);
        ctx.fill();
      };
      head(rodPos, bottom - 30, 0, -1);
      head(left, top + 30, 0, 1);
      drawLabel(view, 'I', rodPos - 16 * bold, bottom - 32, { weight: 600, align: 'right' });
      drawLabel(view, 'I', left - 16 * bold, top + 32, { weight: 600, align: 'right' });
    }

    // Both forces share one scale, so equal arrows mean the resultant is zero
    const longest = Math.max(pullForce, brakingForce);
    const perNewton = Math.min(3 * vectorScale, Math.min(110, 44 * vectorScale) / longest);
    const pullLength = pullForce * perNewton;
    const brakeLength = brakingForce * perNewton;
    const labelY = middle - 20 * bold;
    drawVector(view, { x: rodPos + 7, y: middle }, { x: rodPos + 7 + pullLength, y: middle }, {
      color: INK.weight,
    });
    drawLabel(view, 'pull', rodPos + 16, labelY, { color: INK.weight, weight: 600 });
    if (brakeLength > 5) {
      drawVector(view, { x: rodPos - 7, y: middle }, { x: rodPos - 7 - brakeLength, y: middle }, {
        color: INK.opposing,
      });
      drawLabel(view, 'BIL', rodPos - 16, labelY, { color: INK.opposing, weight: 600, align: 'right' });
    }

    if (rodVel > 0.05) {
      const vLength = Math.min(100, Math.max(20, rodVel * 2.4 * vectorScale));
      drawVector(view, { x: rodPos, y: top - 50 }, { x: rodPos + vLength, y: top - 50 }, {
        color: INK.velocity,
        label: 'v',
        labelOffset: { x: 8, y: 0 },
      });
    }
  }, [brakingForce, fontsReady, theme, pullForce, rodPos, rodVel, vectorScale]);

  const difference = pullForce - brakingForce;
  const motion =
    Math.abs(difference) < pullForce * 0.02
      ? 'Steady: forces balance'
      : difference > 0
        ? 'Speeding up: pull is larger'
        : 'Slowing down: BIL is larger';

  return (
    <SimLayout
      title="Rod sliding on rails"
      intro="Pull the rod through the field and watch the braking force grow with speed until it matches the pull."
      stage={
        <SimCanvas
          ref={canvasRef}
          width={W}
          height={H}
          label={`A metal rod is pulled to the right along two rails joined by a resistor, in a magnetic field into the page. The induced current flows up the rod and the magnetic force on it acts to the left. ${motion}.`}
        />
      }
      actions={
        <>
          <PlayButton playing={isPlaying} onChange={setIsPlaying} />
          <Button onClick={handleReset}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Start from rest
          </Button>
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: 'Motion', value: motion },
            { label: 'Speed, v', value: `${rodVel.toFixed(2)} m s⁻¹`, swatch: INK.velocity },
            { label: 'Terminal velocity', value: `${terminalVelocity.toFixed(2)} m s⁻¹` },
            { label: 'Braking force, BIL', value: `${brakingForce.toFixed(2)} N`, swatch: INK.opposing },
            { label: 'Induced e.m.f., BLv', value: `${inducedEmf.toFixed(2)} V` },
            { label: 'Current, I', value: `${inducedCurrent.toFixed(2)} A` },
            { label: 'Power from the pull', value: `${mechanicalPower.toFixed(1)} W` },
            { label: 'Heating in R, I²R', value: `${electricalPower.toFixed(1)} W` },
          ]}
        />
      }
      controls={
        <>
          <Slider
            label="Pull"
            display={`${pullForce.toFixed(1)} N`}
            value={pullForce}
            min={2}
            max={25}
            step={1}
            onChange={setPullForce}
          />
          <Slider
            label="Magnetic flux density, B"
            display={`${bField.toFixed(1)} T`}
            value={bField}
            min={0.5}
            max={5}
            step={0.5}
            onChange={setBField}
          />
          <Slider
            label="Resistance, R"
            display={`${resistance.toFixed(1)} Ω`}
            value={resistance}
            min={1}
            max={10}
            step={0.5}
            onChange={setResistance}
          />
          <Slider
            label="Arrow length"
            display={`× ${vectorScale.toFixed(1)}`}
            value={vectorScale}
            min={1}
            max={5}
            step={0.5}
            onChange={setVectorScale}
          />
          <p className="text-sm text-pencil">
            The rod has a mass of {ROD_MASS} kg and the rails are {ROD_LENGTH} m apart. At the end of the rails it
            carries on from the left at the same speed.
          </p>
        </>
      }
      notes={
        <>
          <Note title="Terminal velocity">
            <MathTex block math="F = BIL = \frac{B^2L^2v}{R}" />
            <MathTex block math="v_\text{terminal} = \frac{FR}{B^2L^2}" />
            <p className="text-pencil">
              The rod stops accelerating when the braking force equals the pull, so the resultant force is zero.
            </p>
          </Note>
          <Note title="Lenz’s law and energy">
            <MathTex block math="Fv = I^2R \quad \text{at terminal velocity}" />
            <p className="text-pencil">
              The induced current must oppose the motion that causes it. Otherwise the rod would gain energy from
              nothing.
            </p>
          </Note>
        </>
      }
    />
  );
};
