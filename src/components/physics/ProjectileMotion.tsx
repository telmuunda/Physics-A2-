import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  INK,
  drawGraphPaper,
  drawLabel,
  drawVector,
  prepareCanvas,
  useFontsReady,
  useResizeCount,
} from '../../utils/canvas';
import { useTheme } from '../../utils/theme';
import { MathTex } from '../MathTex';
import { Button, Check, Choice, Note, PlayButton, Readouts, SimCanvas, SimLayout, Slider } from '../ui';

const W = 800;
const H = 450;
const PAD = { left: 80, right: 30, top: 30, bottom: 52 };

const GRAVITY_PRESETS = [
  { value: 9.81, label: 'Earth' },
  { value: 1.62, label: 'Moon' },
  { value: 3.72, label: 'Mars' },
  { value: 24.79, label: 'Jupiter' },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Smallest of 1, 2, 5, 10, 20, 50... that is at least `min`. */
function niceStep(min: number) {
  const power = Math.pow(10, Math.floor(Math.log10(min)));
  return ([1, 2, 5, 10].find((m) => m * power >= min) ?? 10) * power;
}

interface Flight {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  landed: boolean;
}

const launchFrom = (speed: number, degrees: number, height: number): Flight => {
  const angle = (degrees * Math.PI) / 180;
  return { x: 0, y: height, vx: speed * Math.cos(angle), vy: speed * Math.sin(angle), t: 0, landed: false };
};

/** One step of the flight, by the midpoint method, which is exact when there is no drag. Stops on the ground. */
function advance(from: Flight, dt: number, gravity: number, drag: number): Flight {
  if (dt <= 0) return from; // the first frame after Play has no time in it
  const acceleration = (vx: number, vy: number) => {
    const speed = Math.hypot(vx, vy);
    return { x: -drag * speed * vx, y: -gravity - drag * speed * vy };
  };
  const start = acceleration(from.vx, from.vy);
  const a = acceleration(from.vx + (start.x * dt) / 2, from.vy + (start.y * dt) / 2);
  const after = (time: number, landed: boolean): Flight => ({
    x: from.x + from.vx * time + (a.x * time * time) / 2,
    y: landed ? 0 : from.y + from.vy * time + (a.y * time * time) / 2,
    vx: from.vx + a.x * time,
    vy: from.vy + a.y * time,
    t: from.t + time,
    landed,
  });
  const next = after(dt, false);
  if (next.y > 0) return next;
  // It reaches the ground part of the way through the step
  return after((-from.vy - Math.sqrt(Math.max(0, from.vy * from.vy - 2 * a.y * from.y))) / a.y, true);
}

export const ProjectileMotion: React.FC = () => {
  const [velocity, setVelocity] = useState<number>(30); // m/s
  const [angle, setAngle] = useState<number>(45); // degrees
  const [height, setHeight] = useState<number>(0); // m
  const [gravity, setGravity] = useState<number>(9.81);
  const [airDrag, setAirDrag] = useState<number>(0); // drag coefficient
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [vectorScale, setVectorScale] = useState<number>(2.5);
  const [showTrail, setShowTrail] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1); // 0.25x, 0.5x, 1x
  const theme = useTheme();
  const resized = useResizeCount();
  const fontsReady = useFontsReady();

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentPos, setCurrentPos] = useState<Flight>(() => launchFrom(30, 45, 0));
  const flightRef = useRef(currentPos);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  // Trajectory history for trail
  const trajectoryPointsRef = useRef<{ x: number; y: number }[]>([]);

  // Theoretical calculations (ideal vacuum)
  const rad = (angle * Math.PI) / 180;
  const v0x = velocity * Math.cos(rad);
  const v0y = velocity * Math.sin(rad);

  const timeToApex = v0y / gravity;
  const maxApexHeight = height + (v0y * v0y) / (2 * gravity);
  const totalFlightTime =
    (v0y + Math.sqrt(v0y * v0y + 2 * gravity * height)) / gravity;
  const totalRange = v0x * totalFlightTime;

  const show = useCallback((flight: Flight) => {
    flightRef.current = flight;
    setCurrentPos(flight);
  }, []);

  const toLaunch = useCallback(() => {
    trajectoryPointsRef.current = [{ x: 0, y: height }];
    show(launchFrom(velocity, angle, height));
  }, [angle, height, show, velocity]);

  const handleReset = () => {
    setIsPlaying(false);
    toLaunch();
  };

  // Before launch, and after landing, a new setting puts the projectile back at the start
  useEffect(() => {
    if (flightRef.current.t === 0 || flightRef.current.landed) toLaunch();
  }, [toLaunch, gravity, airDrag]);

  const updatePhysics = useCallback(
    (dt: number) => {
      const next = advance(flightRef.current, dt, gravity, airDrag);
      trajectoryPointsRef.current.push({ x: next.x, y: next.y });
      show(next);
      if (next.landed) setIsPlaying(false);
    },
    [airDrag, gravity, show]
  );

  const handlePlay = (play: boolean) => {
    if (play && currentPos.landed) toLaunch();
    setIsPlaying(play);
  };

  // Animation Loop
  useEffect(() => {
    if (!isPlaying) {
      lastTimestampRef.current = null;
      return;
    }

    const step = (timestamp: number) => {
      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = timestamp;
      }
      const rawDt = (timestamp - lastTimestampRef.current) / 1000;
      lastTimestampRef.current = timestamp;

      // Cap dt to prevent physics exploding on lag spikes
      const dt = Math.min(rawDt, 0.05) * simSpeed;
      updatePhysics(dt);

      animFrameRef.current = requestAnimationFrame(step);
    };

    animFrameRef.current = requestAnimationFrame(step);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, simSpeed, updatePhysics]);

  // Step 1 frame
  const handleStepForward = () => {
    if (!isPlaying) {
      updatePhysics(0.04);
    }
  };

  // Canvas drawing
  useEffect(() => {
    const view = prepareCanvas(canvasRef.current, W, H);
    if (!view) return;
    const { ctx, k } = view;

    // Scale so the full trajectory fits
    const expectedMaxX = Math.max(80, totalRange * 1.25, currentPos.x * 1.15);
    const expectedMaxY = Math.max(30, maxApexHeight * 1.35, currentPos.y * 1.2);
    const scale = Math.min((W - PAD.left - PAD.right) / expectedMaxX, (H - PAD.top - PAD.bottom) / expectedMaxY);
    const origin = { x: PAD.left, y: H - PAD.bottom };
    const at = (x: number, y: number) => ({ x: origin.x + x * scale, y: origin.y - y * scale });

    // Graph paper with its heavy lines on round numbers of metres, counted from the launch point
    const step = niceStep(64 / scale);
    const square = step * scale;
    const shift = { x: (origin.x % square) - square, y: (origin.y % square) - square };
    ctx.save();
    ctx.translate(shift.x, shift.y);
    drawGraphPaper(ctx, W - shift.x, H - shift.y, square / 5);
    ctx.restore();

    // Axes
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, origin.y);
    ctx.lineTo(W, origin.y);
    ctx.stroke();
    const every = Math.max(1, Math.ceil((44 * k) / square)); // fewer numbers on small screens
    drawLabel(view, '0', origin.x - 7, origin.y + 9 + 8 * k, { align: 'right', size: 12, weight: 400 });
    for (let i = every; origin.x + i * square < W - 34 * k; i += every) {
      drawLabel(view, `${i * step}`, origin.x + i * square, origin.y + 9 + 8 * k, { align: 'center', size: 12, weight: 400 });
    }
    for (let i = every; origin.y - i * square > 24 * k; i += every) {
      drawLabel(view, `${i * step}`, origin.x - 7, origin.y - i * square, { align: 'right', size: 12, weight: 400 });
    }
    drawLabel(view, 'x / m', W - 8, origin.y + 9 + 8 * k, { align: 'right', size: 12 });
    drawLabel(view, 'y / m', origin.x + 8, 10 * k, { size: 12 });

    // Path without drag
    ctx.strokeStyle = INK.pencil;
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * totalFlightTime;
      const p = at(v0x * t, height + v0y * t - 0.5 * gravity * t * t);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Path so far
    if (showTrail && trajectoryPointsRef.current.length > 1) {
      ctx.strokeStyle = INK.velocity;
      ctx.lineWidth = 2;
      ctx.beginPath();
      trajectoryPointsRef.current.forEach((pt, index) => {
        const p = at(pt.x, pt.y);
        if (index === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    // Launcher, on a ledge if it starts above the ground
    const launch = at(0, height);
    if (height > 0) {
      ctx.fillStyle = INK.shade;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(launch.x - 24, launch.y, 24, origin.y - launch.y);
      ctx.fill();
      ctx.stroke();
    }

    // Projectile
    const ball = at(currentPos.x, currentPos.y);
    if (showVectors && (currentPos.vx !== 0 || currentPos.vy !== 0)) {
      const perSpeed = vectorScale;
      const tip = { x: ball.x + currentPos.vx * perSpeed, y: ball.y - currentPos.vy * perSpeed };
      const corner = { x: tip.x, y: ball.y };
      const gTip = { x: ball.x, y: ball.y + Math.min(34, gravity * 1.4 * vectorScale) };
      const across = Math.abs(tip.x - ball.x);
      const up = Math.abs(tip.y - ball.y);

      drawVector(view, ball, gTip, { color: INK.weight });
      if (across > 6 && up > 6) {
        drawVector(view, ball, corner, { color: INK.velocity, dashed: true, width: 1.5 });
        drawVector(view, corner, tip, { color: INK.velocity, dashed: true, width: 1.5 });
      }
      drawVector(view, ball, tip, { color: INK.velocity });

      const label = (text: string, x: number, y: number, color: string) =>
        drawLabel(view, text, clamp(x, 10 * k, W - 10 * k), clamp(y, 10 * k, H - 10 * k), {
          color,
          weight: 600,
          align: 'center',
        });
      const away = up > 6 ? Math.sign(tip.y - ball.y) : 0;
      // g goes on the side the velocity arrow is not
      label('g', gTip.x + (currentPos.vy >= 0 ? 10 : -10) * k, gTip.y - 4, INK.weight);
      label('v', tip.x + 10 * k, tip.y + away * 6 * k, INK.velocity);
    }

    ctx.fillStyle = INK.ink;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 5 * Math.min(k, 1.5), 0, Math.PI * 2);
    ctx.fill();
  }, [
    currentPos,
    fontsReady, theme,
    height,
    totalFlightTime,
    v0x,
    v0y,
    gravity,
    resized,
    showTrail,
    showVectors,
    totalRange,
    maxApexHeight,
    vectorScale,
  ]);

  return (
    <SimLayout
      title="Projectiles"
      intro="Press Play and compare the two velocity components: with no drag, only the vertical one changes."
      stage={
        <SimCanvas
          ref={canvasRef}
          width={W}
          height={H}
          label={`Height against horizontal distance for a projectile launched at ${angle}° and ${velocity} m s⁻¹, with arrows for its velocity v and the acceleration of free fall g.`}
        />
      }
      actions={
        <>
          <PlayButton playing={isPlaying} onChange={handlePlay} />
          <Button onClick={handleStepForward} disabled={isPlaying || currentPos.landed}>
            Step
          </Button>
          <Button onClick={handleReset}>Reset</Button>
          <Choice
            label="Speed"
            value={simSpeed}
            onChange={setSimSpeed}
            options={[0.25, 0.5, 1].map((s) => ({ value: s, label: `${s}×` }))}
          />
        </>
      }
      readouts={
        <Readouts
          items={[
            { label: 'Horizontal velocity', value: `${currentPos.vx.toFixed(1)} m s⁻¹`, swatch: INK.velocity },
            {
              label: 'Vertical velocity',
              value: `${currentPos.vy.toFixed(1).replace('-', '−')} m s⁻¹`,
              swatch: INK.velocity,
            },
            { label: currentPos.landed ? 'Time of flight' : 'Time', value: `${currentPos.t.toFixed(2)} s` },
            { label: 'Distance', value: `${currentPos.x.toFixed(1)} m` },
            { label: 'Height', value: `${currentPos.y.toFixed(1)} m` },
            { label: 'Peak without drag', value: `${maxApexHeight.toFixed(1)} m` },
          ]}
        />
      }
      controls={
        <>
          <Slider
            label={
              <>
                Launch speed <MathTex math="v_0" />
              </>
            }
            display={`${velocity} m s⁻¹`}
            min={5}
            max={60}
            step={1}
            value={velocity}
            onChange={setVelocity}
          />
          <Slider
            label={
              <>
                Launch angle <MathTex math="\theta" />
              </>
            }
            display={`${angle}°`}
            min={0}
            max={90}
            step={1}
            value={angle}
            onChange={setAngle}
          />
          <Slider
            label={
              <>
                Launch height <MathTex math="y_0" />
              </>
            }
            display={`${height} m`}
            min={0}
            max={40}
            step={1}
            value={height}
            onChange={setHeight}
          />
          <Slider
            label={
              <>
                Air drag <MathTex math="k" />
              </>
            }
            display={airDrag === 0 ? 'None' : `${airDrag.toFixed(3)} m⁻¹`}
            min={0}
            max={0.05}
            step={0.005}
            value={airDrag}
            onChange={setAirDrag}
          />
          <Choice
            label={`Gravity, ${gravity} m s⁻²`}
            value={gravity}
            onChange={setGravity}
            options={GRAVITY_PRESETS}
          />
          <div className="flex flex-col">
            <Check label="Arrows" checked={showVectors} onChange={setShowVectors} />
            <Check label="Path so far" checked={showTrail} onChange={setShowTrail} swatch={INK.velocity} />
          </div>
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
          <Note title="Position after time t">
            <MathTex block math="x = v_0 t\cos\theta" />
            <MathTex block math="y = y_0 + v_0 t\sin\theta - \tfrac{1}{2}gt^2" />
            <p className="text-pencil">
              The two directions are independent. The dashed line on the graph is this path, with no drag.
            </p>
          </Note>
          <Note title="Range on level ground">
            <MathTex block math="R = \frac{v_0^2\sin 2\theta}{g}" />
            <p className="text-pencil">
              With no drag, the range is greatest at 45°. Two angles that add up to 90° give the same range.
            </p>
          </Note>
        </>
      }
    />
  );
};
