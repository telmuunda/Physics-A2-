import React, { useState, useEffect, useRef, useCallback } from 'react';
import { INK, drawGraphPaper, drawLabel, drawVector, prepareCanvas, startsPlaying, useResizeCount } from '../../utils/canvas';
import { useTheme } from '../../utils/theme';
import { MathTex } from '../MathTex';
import { Button, Check, Note, PlayButton, Readouts, SimCanvas, SimLayout, Slider } from '../ui';

const W = 500;
const H = 380;
const PIVOT = { x: W / 2, y: 56 };
const PX_PER_METRE = 86;
const PHASE = 250;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const PendulumSimulation: React.FC = () => {
  const [length, setLength] = useState<number>(1.5); // metres
  const [mass, setMass] = useState<number>(1.0); // kg
  const [gravity, setGravity] = useState<number>(9.81); // m/s^2
  const [damping, setDamping] = useState<number>(0.05); // air resistance / friction
  const [releaseAngle, setReleaseAngle] = useState<number>(45); // degrees
  const [isPlaying, setIsPlaying] = useState<boolean>(startsPlaying);
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [vectorScale, setVectorScale] = useState<number>(2.5);
  const [showPhaseSpace, setShowPhaseSpace] = useState<boolean>(true);
  const theme = useTheme();
  const resized = useResizeCount();

  // State of pendulum: theta (radians), omega (angular velocity rad/s)
  const [theta, setTheta] = useState<number>(Math.PI / 4); // 45 degrees
  const [omega, setOmega] = useState<number>(0);

  const stateRef = useRef({ theta: Math.PI / 4, omega: 0 });
  const phaseHistoryRef = useRef<{ theta: number; omega: number }[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  // Theoretical small-angle period
  const smallAnglePeriod = 2 * Math.PI * Math.sqrt(length / gravity);

  // Energy calculations
  const h = length * (1 - Math.cos(stateRef.current.theta));
  const pe = mass * gravity * h;
  const v = length * stateRef.current.omega;
  const ke = 0.5 * mass * v * v;
  const totalE = pe + ke;

  const weight = mass * gravity;
  const tension = weight * Math.cos(theta) + (mass * v * v) / length;
  const restoring = weight * Math.sin(theta);

  /** Holds the bob still at an angle, ready to swing from there. */
  const placeBob = useCallback((radians: number) => {
    stateRef.current = { theta: radians, omega: 0 };
    phaseHistoryRef.current = [];
    setTheta(radians);
    setOmega(0);
  }, []);

  // Update physics with RK4 integration for stability
  const stepPhysics = useCallback(
    (dt: number) => {
      if (isDraggingRef.current) return;

      const f = (th: number, om: number) => {
        const dTheta = om;
        const dOmega = -(gravity / length) * Math.sin(th) - damping * om;
        return { dTheta, dOmega };
      };

      const curTh = stateRef.current.theta;
      const curOm = stateRef.current.omega;

      const k1 = f(curTh, curOm);
      const k2 = f(curTh + 0.5 * dt * k1.dTheta, curOm + 0.5 * dt * k1.dOmega);
      const k3 = f(curTh + 0.5 * dt * k2.dTheta, curOm + 0.5 * dt * k2.dOmega);
      const k4 = f(curTh + dt * k3.dTheta, curOm + dt * k3.dOmega);

      const nextTheta =
        curTh + (dt / 6) * (k1.dTheta + 2 * k2.dTheta + 2 * k3.dTheta + k4.dTheta);
      const nextOmega =
        curOm + (dt / 6) * (k1.dOmega + 2 * k2.dOmega + 2 * k3.dOmega + k4.dOmega);

      stateRef.current = { theta: nextTheta, omega: nextOmega };
      setTheta(nextTheta);
      setOmega(nextOmega);

      // Record phase space
      phaseHistoryRef.current.push({ theta: nextTheta, omega: nextOmega });
      if (phaseHistoryRef.current.length > 300) {
        phaseHistoryRef.current.shift();
      }
    },
    [damping, gravity, length]
  );

  // Animation Loop
  useEffect(() => {
    let animId: number;
    let lastTime: number = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      if (isPlaying) {
        stepPhysics(dt);
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, stepPhysics]);

  // Main Canvas render
  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    const { ctx, k } = view;
    const string = length * PX_PER_METRE;
    const outward = { x: Math.sin(theta), y: Math.cos(theta) };
    const along = { x: Math.cos(theta), y: -Math.sin(theta) }; // direction of increasing angle
    const bob = { x: PIVOT.x + string * outward.x, y: PIVOT.y + string * outward.y };
    const bobRadius = 7 + mass * 3;

    drawGraphPaper(ctx, W, H);

    // Support
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PIVOT.x - 40, PIVOT.y);
    ctx.lineTo(PIVOT.x + 40, PIVOT.y);
    ctx.stroke();

    // Rest position and angle
    ctx.strokeStyle = INK.pencil;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PIVOT.x, PIVOT.y);
    ctx.lineTo(PIVOT.x, PIVOT.y + string + 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(PIVOT.x, PIVOT.y, Math.min(36, string * 0.6), Math.PI / 2, Math.PI / 2 - theta, theta >= 0);
    ctx.stroke();

    // String and bob
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PIVOT.x, PIVOT.y);
    ctx.lineTo(bob.x, bob.y);
    ctx.stroke();
    ctx.fillStyle = INK.shade;
    ctx.beginPath();
    ctx.arc(bob.x, bob.y, bobRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!showVectors) return;

    // One scale for all three forces, so their arrows can be compared. The weight
    // arrow is as long as the setting asks for, unless it or the greatest tension
    // of this swing would leave the sheet.
    const speed = length * omega;
    const swingEnergy = 1 - Math.cos(theta) + (speed * speed) / (2 * gravity * length); // E / mgL
    const lowest = PIVOT.y + string;
    const perWeight = Math.max(
      18,
      Math.min(24 * vectorScale, H - 24 * k - lowest, (lowest - 14 * k) / (1 + 2 * swingEnergy))
    );
    const w = mass * gravity;
    const tensionLength = perWeight * ((w * Math.cos(theta) + (mass * speed * speed) / length) / w);
    const restoringLength = perWeight * Math.abs(Math.sin(theta));
    const wantedLength = (32 * vectorScale * Math.abs(speed)) / Math.sqrt(gravity * length);
    const gap = 7 + 8 * k;
    const label = (text: string, x: number, y: number, color: string, halfWidth: number) =>
      drawLabel(view, text, clamp(x, halfWidth * k, W - halfWidth * k), clamp(y, 11 * k, H - 11 * k), {
        color,
        weight: 600,
        align: 'center',
      });

    const tensionTip = { x: bob.x - outward.x * tensionLength, y: bob.y - outward.y * tensionLength };
    drawVector(view, bob, tensionTip, { color: INK.contact });
    const weightTip = { x: bob.x, y: bob.y + perWeight };
    drawVector(view, bob, weightTip, { color: INK.weight });

    const back = theta > 0 ? -1 : 1;
    const restoringTip = {
      x: bob.x + along.x * restoringLength * back,
      y: bob.y + along.y * restoringLength * back,
    };
    drawVector(view, bob, restoringTip, { color: INK.opposing });

    // Velocity shares a line with the restoring force, so it is drawn just beyond the bob
    const base = {
      x: bob.x + outward.x * (bobRadius + 7),
      y: bob.y + outward.y * (bobRadius + 7),
    };
    const way = speed > 0 ? 1 : -1;
    // Stop the arrow at the edge of the sheet, with room for its label
    const edge = 22 * k;
    const heading = { x: along.x * way, y: along.y * way };
    const roomX = heading.x > 0 ? (W - edge - base.x) / heading.x : (edge - base.x) / (heading.x || -1e-6);
    const roomY = heading.y > 0 ? (H - edge - base.y) / heading.y : (edge - base.y) / (heading.y || -1e-6);
    const speedLength = Math.min(wantedLength, Math.max(0, roomX), Math.max(0, roomY));
    const speedTip = { x: base.x + heading.x * speedLength, y: base.y + heading.y * speedLength };
    drawVector(view, base, speedTip, { color: INK.velocity });

    // Labels last, over every line
    const side = theta >= 0 ? 1 : -1;
    label('T', (bob.x + tensionTip.x) / 2 + along.x * gap * side, (bob.y + tensionTip.y) / 2 + along.y * gap * side, INK.contact, 10);
    label('mg', weightTip.x, weightTip.y + gap * 0.8, INK.weight, 14);
    if (restoringLength > 16) {
      label('mg sin θ', restoringTip.x + along.x * back * (gap + 14 * k), restoringTip.y + along.y * back * gap - 4 * k, INK.opposing, 32);
    }
    if (speedLength > 12) {
      label('v', speedTip.x + heading.x * gap, speedTip.y + heading.y * gap + 2 * k, INK.velocity, 10);
    }
  }, [theta, omega, length, mass, gravity, resized, theme, showPhaseSpace, showVectors, vectorScale]);

  // Phase Space Canvas render
  useEffect(() => {
    if (!showPhaseSpace) return;
    const view = prepareCanvas(phaseCanvasRef.current, PHASE, PHASE);
    if (!view) return;
    const { ctx, k } = view;
    const mid = PHASE / 2;
    drawGraphPaper(ctx, PHASE, PHASE, 12.5);

    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(PHASE, mid);
    ctx.moveTo(mid, 0);
    ctx.lineTo(mid, PHASE);
    ctx.stroke();

    // 90° sits 100 units out; the ω axis is scaled to the fastest swing possible from there
    const scaleTheta = 100 / (Math.PI / 2);
    const omegaMax = Math.sqrt((2 * gravity) / length);
    const scaleOmega = 100 / omegaMax;

    ctx.strokeStyle = INK.velocity;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    phaseHistoryRef.current.forEach((pt, i) => {
      const x = mid + pt.theta * scaleTheta;
      const y = mid - pt.omega * scaleOmega;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = INK.ink;
    ctx.beginPath();
    ctx.arc(mid + stateRef.current.theta * scaleTheta, mid - stateRef.current.omega * scaleOmega, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(mid + 100, mid - 4);
    ctx.lineTo(mid + 100, mid + 4);
    ctx.moveTo(mid - 4, mid - 100);
    ctx.lineTo(mid + 4, mid - 100);
    ctx.stroke();
    drawLabel(view, 'θ', PHASE - 10 * k, mid - 12 * k, { align: 'center', weight: 600 });
    drawLabel(view, 'ω', mid - 14 * k, 11 * k, { align: 'center', weight: 600 });
    drawLabel(view, '90°', mid + 100, mid + 14 * k, { align: 'center', size: 11 });
    drawLabel(view, `${omegaMax.toFixed(1)} rad s⁻¹`, mid + 9, mid - 100, { size: 11 });
  }, [theta, omega, gravity, length, resized, theme, showPhaseSpace]);

  // Dragging the bob
  const followPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width) * W - PIVOT.x;
    const dy = ((e.clientY - rect.top) / rect.height) * H - PIVOT.y;
    if (dy <= 0) return false;
    placeBob(Math.atan2(dx, dy));
    return true;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!followPointer(e)) return;
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current) followPointer(e);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const potentialShare = totalE > 0 ? (pe / totalE) * 100 : 0;

  return (
    <SimLayout
      title="Pendulum"
      intro="Drag the bob or set a release angle, then watch energy pass between potential and kinetic as it swings."
      stage={
        <div className={showPhaseSpace ? 'grid md:grid-cols-[2fr_1fr]' : undefined}>
          <SimCanvas
            ref={canvasRef}
            width={W}
            height={H}
            label="A pendulum bob on a string, with arrows for tension T, weight mg, the restoring force mg sin θ and velocity v."
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="cursor-grab touch-pan-y active:cursor-grabbing"
          />
          {showPhaseSpace && (
            <figure className="grid grid-cols-2 border-t border-rule md:block md:border-t-0 md:border-l">
              <SimCanvas
                ref={phaseCanvasRef}
                width={PHASE}
                height={PHASE}
                label="Graph of angular velocity ω against angle θ, traced as the pendulum swings."
              />
              <figcaption className="border-l border-rule px-4 py-3 text-sm text-pencil md:border-t md:border-l-0">
                Phase portrait, θ against ω. Without damping it is a closed loop. Damping makes it spiral in.
              </figcaption>
            </figure>
          )}
        </div>
      }
      actions={
        <>
          <PlayButton playing={isPlaying} onChange={setIsPlaying} />
          <Button onClick={() => placeBob((releaseAngle * Math.PI) / 180)}>Release from {releaseAngle}°</Button>
          <Check label="Arrows" checked={showVectors} onChange={setShowVectors} />
          <Check label="Phase portrait" checked={showPhaseSpace} onChange={setShowPhaseSpace} />
        </>
      }
      readouts={
        <div className="space-y-5">
          <Readouts
            items={[
              { label: 'Speed', value: `${Math.abs(v).toFixed(2)} m s⁻¹`, swatch: INK.velocity },
              { label: 'Tension', value: `${tension.toFixed(1)} N`, swatch: INK.contact },
              { label: 'Weight', value: `${weight.toFixed(1)} N`, swatch: INK.weight },
              { label: 'Restoring force', value: `${Math.abs(restoring).toFixed(1)} N`, swatch: INK.opposing },
              { label: 'Small-angle period', value: `${smallAnglePeriod.toFixed(2)} s` },
            ]}
          />
          <div>
            <div aria-hidden="true" className="flex h-3 bg-rule">
              <div style={{ width: `${potentialShare}%`, background: INK.weight }} />
              <div style={{ width: `${totalE > 0 ? 100 - potentialShare : 0}%`, background: INK.velocity }} />
            </div>
            <dl className="mt-2 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm tabular-nums">
              <div className="flex gap-1.5">
                <dt className="text-pencil">Potential energy</dt>
                <dd className="font-semibold" style={{ color: INK.weight }}>
                  {pe.toFixed(2)} J
                </dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-pencil">Total</dt>
                <dd className="font-semibold">{totalE.toFixed(2)} J</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-pencil">Kinetic energy</dt>
                <dd className="font-semibold" style={{ color: INK.velocity }}>
                  {ke.toFixed(2)} J
                </dd>
              </div>
            </dl>
          </div>
        </div>
      }
      controls={
        <>
          <Slider
            label="Release angle"
            display={`${releaseAngle}°`}
            min={5}
            max={85}
            step={5}
            value={releaseAngle}
            onChange={(value) => {
              setReleaseAngle(value);
              placeBob((value * Math.PI) / 180);
            }}
          />
          <Slider
            label={
              <>
                String length <MathTex math="L" />
              </>
            }
            display={`${length.toFixed(2)} m`}
            min={0.5}
            max={2.5}
            step={0.05}
            value={length}
            onChange={setLength}
          />
          <Slider
            label={
              <>
                Mass of bob <MathTex math="m" />
              </>
            }
            display={`${mass.toFixed(1)} kg`}
            min={0.2}
            max={4}
            step={0.1}
            value={mass}
            onChange={setMass}
          />
          <Slider
            label={
              <>
                Damping <MathTex math="\gamma" />
              </>
            }
            display={damping === 0 ? 'None' : `${damping.toFixed(3)} s⁻¹`}
            min={0}
            max={0.2}
            step={0.005}
            value={damping}
            onChange={setDamping}
          />
          <Slider
            label={
              <>
                Gravity <MathTex math="g" />
              </>
            }
            display={`${gravity.toFixed(2)} m s⁻²`}
            min={1.6}
            max={25}
            step={0.1}
            value={gravity}
            onChange={setGravity}
          />
          <Slider
            label="Arrow length"
            display={`${vectorScale.toFixed(1)}×`}
            min={1}
            max={5}
            step={0.5}
            value={vectorScale}
            onChange={setVectorScale}
          />
        </>
      }
      notes={
        <>
          <Note title="Small angles give simple harmonic motion">
            <MathTex block math="\sin\theta \approx \theta \implies T = 2\pi\sqrt{\frac{L}{g}}" />
            <p className="text-pencil">
              At larger angles the restoring force grows more slowly than the angle, so each swing takes longer.
            </p>
          </Note>
          <Note title="Tension keeps the bob on its arc">
            <MathTex block math="T - mg\cos\theta = \frac{mv^2}{L}" />
            <p className="text-pencil">
              Tension is greatest at the lowest point, where the bob is fastest and the string is vertical.
            </p>
          </Note>
          <Note title="Equation of motion">
            <MathTex
              block
              math="\frac{d^2\theta}{dt^2} + \gamma\frac{d\theta}{dt} + \frac{g}{L}\sin\theta = 0"
            />
            <p className="text-pencil">The simulation solves this directly, without the small-angle approximation.</p>
          </Note>
        </>
      }
    />
  );
};
