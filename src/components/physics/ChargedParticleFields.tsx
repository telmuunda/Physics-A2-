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
  const [pos, setPos] = useState<{ x: number; y: number; vx: number; vy: number }>({
    x: 40,
    y: 225,
    vx: 40,
    vy: 0,
  });

  const trailRef = useRef<{ x: number; y: number }[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitCentreRef = useRef({ x: 372, y: 380 });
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
        const q = chargeType === '+' ? 1.0 : -1.0;
        const m = Math.max(0.2, particleMass);

        let nextVx = prev.vx;
        let nextVy = prev.vy;

        if (mode === 'velocity_selector') {
          // In velocity selector region: x between 120 and 640
          if (prev.x >= 120 && prev.x <= 640) {
            // E-field is downward (+y)
            const FE_y = q * eField; // Downward for +q, Upward for -q

            // B-field is into page (+z)
            // Magnetic force F_B = q(v x B)
            // v = (vx, vy, 0), B = (0, 0, B)
            // v x B = (vy*B - 0, 0 - vx*B, 0) = (vy*B, -vx*B)
            // For +q with vx > 0: FB_y = -q * vx * B (Upward)
            const FB_x = q * prev.vy * bField;
            const FB_y = -q * prev.vx * bField;

            nextVx += (FB_x / (m * 2)) * dt;
            nextVy += ((FE_y + FB_y) / (m * 2)) * dt;
          }
        } else {
          // Pure magnetic circle region: x in [80, 720], y in [50, 400]
          if (prev.x >= 80 && prev.x <= 720 && prev.y >= 50 && prev.y <= 420) {
            // The force is always perpendicular to v, so turn the velocity through
            // qB/m x dt. Adding a x dt instead would speed the particle up.
            const turn = ((q * bField) / m) * dt;
            nextVx = prev.vx * Math.cos(turn) + prev.vy * Math.sin(turn);
            nextVy = prev.vy * Math.cos(turn) - prev.vx * Math.sin(turn);
          }
        }

        const nextX = prev.x + nextVx * dt;
        const nextY = prev.y + nextVy * dt;

        trailRef.current.push({ x: nextX, y: nextY });
        if (trailRef.current.length > 500) trailRef.current.shift();

        // Respawn if out of bounds
        if (nextX > 780 || nextX < 10 || nextY > 440 || nextY < 20) {
          setTimeout(handleReset, 100);
          return prev;
        }

        return { x: nextX, y: nextY, vx: nextVx, vy: nextVy };
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [bField, chargeType, eField, handleReset, isPlaying, mode, particleMass]);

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
      const left = 120;
      const right = 640;
      const top = 120;
      const bottom = 330;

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
      if (pos.x >= 120 && pos.x <= 640) {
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
    drawVector(view, at, { x: at.x + along.x * vLength, y: at.y + along.y * vLength }, {
      color: INK.velocity,
      label: 'v',
      labelOffset: { x: along.x * 14 * bold, y: along.y * 14 * bold },
      labelAlign: 'center',
    });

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
  }, [bField, chargeType, eField, fontsReady, mode, particleMass, pos, vectorScale, zoom]);

  const isSelector = mode === 'velocity_selector';
  const balanced = Math.abs(velocity - vSelected) < 2;
  const result = balanced
    ? 'Balanced: goes straight through'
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
