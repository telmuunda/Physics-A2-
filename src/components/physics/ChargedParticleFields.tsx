import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RotateCcw } from 'lucide-react';
import { MathTex } from '../MathTex';
import { Button, Choice, Note, PlayButton, Readouts, SimCanvas, SimLayout, Slider } from '../ui';
import {
  INK,
  drawGraphPaper,
  drawLabel,
  drawVector,
  prepareCanvas,
  startsPlaying,
  useFontsReady,
  type CanvasView,
} from '../../utils/canvas';
import { useTheme } from '../../utils/theme';

const W = 800;
const H = 450;

/** Canvas units per simulation unit. Each one makes a large graph square a round number of units. */
const ZOOM_STEPS = [250, 100, 50, 25, 10, 5, 2.5, 1, 0.5, 0.25];

/** A field into the page, drawn as an exam paper draws it: a row of crosses. */
function drawCross({ ctx, k }: CanvasView, x: number, y: number) {
  const arm = 4 * Math.min(k, 1.5);
  ctx.beginPath();
  ctx.moveTo(x - arm, y - arm);
  ctx.lineTo(x + arm, y + arm);
  ctx.moveTo(x + arm, y - arm);
  ctx.lineTo(x - arm, y + arm);
  ctx.stroke();
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** What it ran into, if it did not get through the selector. */
  stoppedBy?: 'positive plate' | 'negative plate' | 'wall';
}

/** Inside faces of the velocity selector, in canvas units. The slit is open from 210 to 240. */
const SELECTOR = { left: 120, right: 640, wall: 10, top: 120, bottom: 330, middle: 225, halfSlit: 15 };
const PARTICLE_RADIUS = 8;

/** Stops a particle at the surface of a plate, or of a wall if it misses the slit. */
function stopAtSelector(from: Particle, to: Particle): Particle {
  const { left, right, wall, top, bottom, middle, halfSlit } = SELECTOR;
  const r = PARTICLE_RADIUS;
  if (from.x < left || from.x > right + wall) return to;
  if (to.y - r <= top) return { ...to, y: top + r, stoppedBy: 'positive plate' };
  if (to.y + r >= bottom) return { ...to, y: bottom - r, stoppedBy: 'negative plate' };
  const inSlit = Math.abs(to.y - middle) <= halfSlit - r / 2;
  if (to.x + r >= right && to.x - r <= right + wall && !inSlit) return { ...to, x: Math.min(to.x, right - r), stoppedBy: 'wall' };
  if (to.vx < 0 && to.x - r <= left && !inSlit) return { ...to, x: left + r, stoppedBy: 'wall' };
  return to;
}

export const ChargedParticleFields: React.FC = () => {
  const [mode, setMode] = useState<'velocity_selector' | 'magnetic_circle'>('velocity_selector');
  const [chargeType, setChargeType] = useState<'+' | '-'>('+');
  const [particleMass, setParticleMass] = useState<number>(1.0); // relative units
  const [velocity, setVelocity] = useState<number>(40); // m/s
  const [eField, setEField] = useState<number>(200); // V/m
  const [bField, setBField] = useState<number>(5.0); // T
  const [vectorScale, setVectorScale] = useState<number>(2.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(startsPlaying);

  // Particle state: x, y, vx, vy
  const [pos, setPos] = useState<Particle>({
    x: 40,
    y: 225,
    vx: 40,
    vy: 0,
  });

  const trailRef = useRef<{ x: number; y: number }[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitCentreRef = useRef({ x: 372, y: 380 });
  const theme = useTheme();
  const fontsReady = useFontsReady();

  // Selected velocity for undeflected condition: v_select = E / B
  const vSelected = eField / (bField || 0.001);

  // Reset particle
  const handleReset = useCallback(() => {
    if (mode === 'velocity_selector') {
      setPos({ x: 40, y: 225, vx: velocity, vy: 0 });
      trailRef.current = [{ x: 40, y: 225 }];
    } else {
      // Magnetic circle: start from bottom center shooting upward
      setPos({ x: 380, y: 380, vx: 0, vy: -velocity });
      trailRef.current = [{ x: 380, y: 380 }];
    }
  }, [mode, velocity]);

  useEffect(() => {
    handleReset();
  }, [mode, velocity, handleReset]);

  // Physics update loop
  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.03);
      lastTime = time;

      setPos((prev) => {
        if (prev.stoppedBy) return prev;
        const q = chargeType === '+' ? 1.0 : -1.0;
        const m = Math.max(0.2, particleMass);

        // Under a magnetic force the velocity turns through qB/m x dt. With an electric field as well, it
        // turns about the velocity E/B at which the two forces cancel. The selector uses twice the mass.
        const inSelector = mode === 'velocity_selector';
        const inField = inSelector
          ? prev.x >= SELECTOR.left && prev.x <= SELECTOR.right
          : prev.x >= 80 && prev.x <= 720 && prev.y >= 50 && prev.y <= 420;
        const steady = inSelector ? eField / bField : 0;
        const turn = inField ? ((q * bField) / (inSelector ? 2 * m : m)) * dt : 0;
        const nextVx = steady + (prev.vx - steady) * Math.cos(turn) + prev.vy * Math.sin(turn);
        const nextVy = prev.vy * Math.cos(turn) - (prev.vx - steady) * Math.sin(turn);

        const nextX = prev.x + nextVx * dt;
        const nextY = prev.y + nextVy * dt;

        const next = { x: nextX, y: nextY, vx: nextVx, vy: nextVy };

        trailRef.current.push({ x: nextX, y: nextY });
        if (trailRef.current.length > 500) trailRef.current.shift();

        // Respawn if out of bounds
        if (nextX > 780 || nextX < 10 || nextY > 440 || nextY < 20) {
          setTimeout(handleReset, 100);
          return prev;
        }

        return mode === 'velocity_selector' ? stopAtSelector(prev, next) : next;
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [bField, chargeType, eField, handleReset, isPlaying, mode, particleMass]);

  // Leave a stopped particle in view for a moment, then fire the next one
  useEffect(() => {
    if (!pos.stoppedBy || !isPlaying) return;
    const timer = setTimeout(handleReset, 1500);
    return () => clearTimeout(timer);
  }, [handleReset, isPlaying, pos.stoppedBy]);

  // Radius in magnetic field: r = mv / (Bq), with q = 1
  const orbitRadius = (particleMass * velocity) / bField;
  const zoom = ZOOM_STEPS.find((z) => 2 * orbitRadius * z <= 300) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1];

  // Canvas drawing
  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    const { ctx, k } = view;
    const bold = Math.min(k, 1.6);
    const sign = chargeType === '+' ? 1 : -1;
    const speed = Math.hypot(pos.vx, pos.vy) || 0.001;

    drawGraphPaper(ctx, W, H);

    let toCanvas = (p: { x: number; y: number }) => p;

    if (mode === 'velocity_selector') {
      const { left, right, top, bottom } = SELECTOR;

      // Uniform electric field, positive plate to negative plate
      ctx.globalAlpha = 0.45;
      for (let x = left + 40; x < right; x += 60) {
        drawVector(view, { x, y: top + 4 }, { x, y: bottom - 4 }, { color: INK.opposing, width: 1.2 });
      }
      ctx.globalAlpha = 1;

      ctx.strokeStyle = INK.pencil;
      ctx.lineWidth = 1.2 * bold;
      for (let x = left + 10; x < right; x += 60) {
        for (let y = top + 30; y < bottom; y += 50) drawCross(view, x, y);
      }

      // Plates, and the slits that let only a narrow beam in and out
      ctx.fillStyle = INK.shade;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 1.5 * bold;
      for (const [x, y, w, h] of [
        [left, top - 12, right - left, 12],
        [left, bottom, right - left, 12],
        [left - 10, 40, 10, 170],
        [left - 10, 240, 10, 170],
        [right, 40, 10, 170],
        [right, 240, 10, 170],
      ]) {
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
      }
      drawLabel(view, 'positive plate', (left + right) / 2, top - 34, { color: INK.pencil, align: 'center' });
      drawLabel(view, 'negative plate', (left + right) / 2, bottom + 36, { color: INK.pencil, align: 'center' });

      // The path of a particle that is not deflected
      ctx.strokeStyle = INK.pencil;
      ctx.lineWidth = 1 * bold;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(30, 225);
      ctx.lineTo(770, 225);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const field = { left: 80, right: 720, top: 50, bottom: 420 };

      // Keep the orbit in the middle of the graph paper, at a scale that shows all of it
      const inField = pos.x >= field.left && pos.x <= field.right && pos.y >= field.top && pos.y <= field.bottom;
      if (inField) {
        const r = (particleMass * speed) / bField;
        orbitCentreRef.current = {
          x: pos.x + ((sign * pos.vy) / speed) * r,
          y: pos.y - ((sign * pos.vx) / speed) * r,
        };
      }
      const centre = orbitCentreRef.current;
      toCanvas = (p) => ({ x: W / 2 + (p.x - centre.x) * zoom, y: H / 2 + (p.y - centre.y) * zoom });

      const topLeft = toCanvas({ x: field.left, y: field.top });
      const bottomRight = toCanvas({ x: field.right, y: field.bottom });
      ctx.strokeStyle = INK.pencil;
      ctx.lineWidth = 1.2 * bold;
      for (let x = 25; x < W; x += 50) {
        for (let y = 25; y < H; y += 50) {
          if (x > topLeft.x && x < bottomRight.x && y > topLeft.y && y < bottomRight.y) drawCross(view, x, y);
        }
      }
      ctx.strokeStyle = INK.ink;
      ctx.setLineDash([8, 5]);
      ctx.strokeRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);
      ctx.setLineDash([]);
      if (bottomRight.y < H - 60) {
        drawLabel(view, 'edge of field', W - 20, bottomRight.y + 24, { color: INK.pencil, align: 'right' });
      }
    }

    // Path so far
    if (trailRef.current.length > 1) {
      ctx.strokeStyle = INK.velocity;
      ctx.lineWidth = 2 * bold;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      trailRef.current.forEach((point, i) => {
        const p = toCanvas(point);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    const at = toCanvas(pos);
    const along = { x: pos.vx / speed, y: pos.vy / speed };

    if (mode === 'velocity_selector') {
      if (!pos.stoppedBy && pos.x >= SELECTOR.left && pos.x <= SELECTOR.right) {
        // Both forces share one scale, so equal arrows mean equal forces
        const electric = eField;
        const magnetic = Math.abs(pos.vx * bField);
        const perUnit = Math.min(0.12 * vectorScale, (26 * vectorScale) / Math.max(electric, magnetic));
        drawVector(view, at, { x: at.x, y: at.y + sign * electric * perUnit }, {
          color: INK.opposing,
          label: 'electric force',
          labelOffset: { x: 0, y: sign * 14 * bold },
          labelAlign: 'center',
        });
        drawVector(view, at, { x: at.x, y: at.y - sign * magnetic * perUnit }, {
          color: INK.resultant,
          label: 'magnetic force',
          labelOffset: { x: 0, y: sign * -14 * bold },
          labelAlign: 'center',
        });
      }
    } else {
      const force = Math.min(130, Math.max(28, speed * bField * 0.15 * vectorScale));
      const inward = { x: sign * along.y, y: -sign * along.x };
      const gap = 12 * bold;
      drawVector(view, at, { x: at.x + inward.x * force, y: at.y + inward.y * force }, {
        color: INK.resultant,
        label: 'F',
        labelOffset: { x: inward.x * gap, y: inward.y * gap },
        labelAlign: 'center',
      });
    }

    const vLength = Math.min(130, Math.max(24, speed * 0.6 * vectorScale));
    if (!pos.stoppedBy) {
      drawVector(view, at, { x: at.x + along.x * vLength, y: at.y + along.y * vLength }, {
        color: INK.velocity,
        label: 'v',
        labelOffset: { x: along.x * 14 * bold, y: along.y * 14 * bold },
        labelAlign: 'center',
      });
    }

    // The particle, with its sign
    const r = 8 * bold;
    ctx.fillStyle = sign > 0 ? INK.positive : INK.negative;
    ctx.beginPath();
    ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK.paper;
    ctx.lineWidth = 1.8 * bold;
    ctx.beginPath();
    ctx.moveTo(at.x - r * 0.55, at.y);
    ctx.lineTo(at.x + r * 0.55, at.y);
    if (sign > 0) {
      ctx.moveTo(at.x, at.y - r * 0.55);
      ctx.lineTo(at.x, at.y + r * 0.55);
    }
    ctx.stroke();

    if (mode === 'magnetic_circle') {
      drawLabel(view, `large square = ${50 / zoom} units`, 20, H - 28, { color: INK.pencil });
    }
  }, [bField, chargeType, eField, fontsReady, theme, mode, particleMass, pos, vectorScale, zoom]);

  const isSelector = mode === 'velocity_selector';
  const balanced = Math.abs(velocity - vSelected) < 2;
  const result = pos.stoppedBy
    ? `Deflected: hits the ${pos.stoppedBy}`
    : balanced
      ? 'Balanced: goes straight through'
      : pos.x > SELECTOR.right
        ? 'Deflected a little: still fits through the slit'
        : `Deflected: ${vSelected > velocity ? 'electric' : 'magnetic'} force is larger`;

  return (
    <SimLayout
      title={isSelector ? 'Velocity selector' : 'Circular path in a magnetic field'}
      intro={
        isSelector
          ? 'Change the speed, B or E, and find the combination that lets the particle through undeflected.'
          : 'Raise B to tighten the path, then raise the speed or the mass to widen it.'
      }
      stage={
        <SimCanvas
          ref={canvasRef}
          width={W}
          height={H}
          label={
            isSelector
              ? `A ${chargeType === '+' ? 'positive' : 'negative'} particle enters crossed electric and magnetic fields between two plates. ${result}.`
              : `A ${chargeType === '+' ? 'positive' : 'negative'} particle curves in a magnetic field directed into the page. The force points to the centre of its path.`
          }
        />
      }
      actions={
        <>
          <PlayButton playing={isPlaying} onChange={setIsPlaying} />
          <Button onClick={handleReset}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Fire again
          </Button>
        </>
      }
      readouts={
        <Readouts
          items={
            isSelector
              ? [
                  { label: 'Speed on entry', value: `${velocity} m s⁻¹`, swatch: INK.velocity },
                  { label: 'Speed that passes, E/B', value: `${vSelected.toFixed(1)} m s⁻¹` },
                  { label: 'Result', value: result },
                ]
              : [
                  { label: 'Launch speed', value: `${velocity} m s⁻¹`, swatch: INK.velocity },
                  { label: 'Radius, mv/Bq', value: `${orbitRadius.toFixed(1)} units` },
                  { label: 'Magnetic force', value: 'Towards the centre', swatch: INK.resultant },
                ]
          }
        />
      }
      controls={
        <>
          <Choice
            label="Experiment"
            options={[
              { value: 'velocity_selector', label: 'Velocity selector' },
              { value: 'magnetic_circle', label: 'Circular path' },
            ]}
            value={mode}
            onChange={setMode}
          />
          <Choice
            label="Charge"
            options={[
              { value: '+', label: 'Positive' },
              { value: '-', label: 'Negative' },
            ]}
            value={chargeType}
            onChange={setChargeType}
          />
          <Slider
            label="Speed, v"
            display={`${velocity} m s⁻¹`}
            value={velocity}
            min={10}
            max={80}
            step={2}
            onChange={setVelocity}
          />
          <Slider
            label="Magnetic flux density, B"
            display={`${bField.toFixed(1)} T`}
            value={bField}
            min={1}
            max={10}
            step={0.5}
            onChange={setBField}
          />
          {isSelector && (
            <Slider
              label="Electric field strength, E"
              display={`${eField} V m⁻¹`}
              value={eField}
              min={50}
              max={500}
              step={25}
              onChange={setEField}
            />
          )}
          <Slider
            label="Mass, m"
            display={`${particleMass.toFixed(1)} units`}
            value={particleMass}
            min={0.5}
            max={4}
            step={0.5}
            onChange={setParticleMass}
            hint={isSelector ? undefined : 'Mass, charge and radius are in scaled units: compare them, do not quote them.'}
          />
          <Slider
            label="Arrow length"
            display={`× ${vectorScale.toFixed(1)}`}
            value={vectorScale}
            min={1}
            max={4}
            step={0.5}
            onChange={setVectorScale}
          />
        </>
      }
      notes={
        <>
          <Note title="Velocity selector">
            <MathTex block math="qE = Bqv \implies v = \frac{E}{B}" />
            <p className="text-pencil">
              The charge cancels and the mass never appears, so only the speed decides which particles pass straight
              through.
            </p>
          </Note>
          <Note title="Circular path">
            <MathTex block math="Bqv = \frac{mv^2}{r} \implies r = \frac{mv}{Bq}" />
            <p className="text-pencil">
              The magnetic force is always at right angles to the velocity, so it does no work and the speed stays
              constant.
            </p>
          </Note>
        </>
      }
    />
  );
};
